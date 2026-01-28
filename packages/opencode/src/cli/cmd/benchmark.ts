import type { Argv } from "yargs"
import { cmd } from "./cmd"
import { bootstrap } from "../bootstrap"
import { Provider } from "../../provider/provider"
import { streamText } from "ai"
import { Storage } from "../../storage/storage"

/**
 * Benchmark Command - Showcase Cerebras's Speed Advantage
 *
 * Runs identical prompts across providers and compares speed metrics.
 * Provides concrete, reproducible proof of Cerebras's performance edge.
 */

interface BenchmarkResult {
  provider: string
  model: string
  timeToFirstToken: number
  totalTime: number
  tokensGenerated: number
  tokensPerSecond: number
  success: boolean
  error?: string
  timestamp: number
}

const DEFAULT_PROMPT = "Write a concise explanation (100 words) of how neural networks learn through backpropagation."

export const BenchmarkCommand = cmd({
  command: "benchmark",
  describe: "compare inference speed across providers (showcases Cerebras advantage)",
  builder: (yargs: Argv) => {
    return yargs
      .option("prompt", {
        describe: "custom prompt to benchmark",
        type: "string",
      })
      .option("providers", {
        describe: "comma-separated provider IDs (default: cerebras,openai,anthropic)",
        type: "string",
      })
      .option("iterations", {
        describe: "number of runs per provider",
        type: "number",
        default: 3,
      })
      .option("history", {
        describe: "show benchmark history",
        type: "boolean",
      })
  },
  handler: async (args) => {
    await bootstrap(process.cwd(), async () => {
      if (args.history) {
        await displayHistory()
        return
      }

      const providers = args.providers ? args.providers.split(",") : ["cerebras", "openai", "anthropic"]
      await runBenchmark(args.prompt || DEFAULT_PROMPT, providers, args.iterations || 3)
    })
  },
})

async function runBenchmark(prompt: string, providerIDs: string[], iterations: number) {
  console.log("\n┌────────────────────────────────────────────────────────┐")
  console.log("│           CEREBRAS SPEED BENCHMARK                     │")
  console.log("└────────────────────────────────────────────────────────┘\n")

  const allProviders = await Provider.list()
  const results: BenchmarkResult[] = []

  for (const providerID of providerIDs) {
    const provider = allProviders.find((p) => p.id === providerID)
    if (!provider) {
      console.log(`⚠️  Provider "${providerID}" not found, skipping...`)
      continue
    }

    const modelID = Object.keys(provider.models)[0]
    if (!modelID) continue

    console.log(`\n🔄 Testing ${provider.name} (${modelID})...`)

    for (let i = 0; i < iterations; i++) {
      try {
        const result = await benchmarkRun(provider, modelID, prompt)
        results.push(result)
        console.log(`  Run ${i + 1}: ${result.tokensPerSecond.toFixed(0)} t/s`)
      } catch (error) {
        console.log(`  Run ${i + 1}: Failed - ${error}`)
      }
    }
  }

  displayResults(results)
  await saveResults(results)
}

async function benchmarkRun(provider: Provider.Info, modelID: string, prompt: string): Promise<BenchmarkResult> {
  const startTime = Date.now()
  let firstTokenTime: number | null = null
  let tokenCount = 0

  const model = Provider.load(provider.id, modelID)

  const stream = streamText({
    model,
    prompt,
    maxTokens: 200,
  })

  for await (const chunk of stream.textStream) {
    if (firstTokenTime === null) {
      firstTokenTime = Date.now()
    }
    tokenCount += 1
  }

  const endTime = Date.now()
  const ttft = firstTokenTime ? firstTokenTime - startTime : 0
  const totalTime = endTime - startTime
  const tps = totalTime > 0 ? (tokenCount / totalTime) * 1000 : 0

  return {
    provider: provider.name,
    model: modelID,
    timeToFirstToken: ttft,
    totalTime,
    tokensGenerated: tokenCount,
    tokensPerSecond: tps,
    success: true,
    timestamp: Date.now(),
  }
}

function displayResults(results: BenchmarkResult[]) {
  const grouped: Record<string, BenchmarkResult[]> = {}
  for (const result of results) {
    const key = `${result.provider}/${result.model}`
    if (!grouped[key]) grouped[key] = []
    grouped[key].push(result)
  }

  const averages = Object.entries(grouped).map(([key, runs]) => {
    const successful = runs.filter((r) => r.success)
    if (successful.length === 0) return null

    return {
      provider: key,
      avgTPS: successful.reduce((sum, r) => sum + r.tokensPerSecond, 0) / successful.length,
      avgTotal: successful.reduce((sum, r) => sum + r.totalTime, 0) / successful.length,
    }
  }).filter(Boolean)

  averages.sort((a, b) => (b?.avgTPS || 0) - (a?.avgTPS || 0))

  console.log("\n\n┌──────────────────────────────────────────────────────┐")
  console.log("│                BENCHMARK RESULTS                     │")
  console.log("├──────────────────────────────────────────────────────┤")

  for (const avg of averages) {
    if (!avg) continue
    const name = avg.provider.padEnd(30)
    const tps = Math.round(avg.avgTPS).toString().padStart(6)
    const total = `${Math.round(avg.avgTotal)}ms`.padStart(8)
    const fastest = avg === averages[0] ? " ⚡ FASTEST" : ""

    console.log(`│ ${name} ${tps} t/s  ${total}${fastest.padEnd(12)} │`)
  }

  console.log("└──────────────────────────────────────────────────────┘\n")
}

async function saveResults(results: BenchmarkResult[]) {
  const history = (await Storage.read<BenchmarkResult[]>(["benchmark", "history"])) || []
  history.push(...results)
  if (history.length > 1000) history.splice(0, history.length - 1000)
  await Storage.write(["benchmark", "history"], history)
}

async function displayHistory() {
  const history = (await Storage.read<BenchmarkResult[]>(["benchmark", "history"])) || []
  if (history.length === 0) {
    console.log("\n📊 No benchmark history found.\n")
    return
  }

  console.log(`\n📊 ${history.length} benchmark results in history\n`)
}
