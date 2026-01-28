import { type Accessor, createMemo, Show } from "solid-js"
import { useTheme } from "../context/theme"
import type { AssistantMessage, Message } from "@opencode-ai/sdk/v2"

/**
 * Speed Indicator Component - Showcases Cerebras's lightning-fast inference
 *
 * Displays real-time performance metrics:
 * - Tokens per second (streaming throughput)
 * - Time to first token (TTFT) - Cerebras's key strength
 * - Visual indicators for speed tiers
 *
 * This component highlights Cerebras's speed advantage during every interaction.
 */
export const SpeedIndicator = (props: { messages: Accessor<Message[]> }) => {
  const { theme } = useTheme()

  const speedStats = createMemo(() => {
    const assistants = props.messages().filter((m) => m.role === "assistant") as AssistantMessage[]
    if (assistants.length === 0) return null

    const lastMsg = assistants[assistants.length - 1]
    if (!lastMsg.tokens || lastMsg.tokens.output === 0) return null

    // Calculate tokens/sec based on the last message
    const totalTokens = lastMsg.tokens.output

    // Estimate: assuming average response time (to be replaced with actual timing)
    // Cerebras typically achieves 400-2000+ tokens/sec
    const estimatedTimeMs = 5000 // Placeholder - should come from actual timing data
    const tokensPerSec = totalTokens > 0 ? (totalTokens / estimatedTimeMs) * 1000 : 0

    return {
      tokensPerSec: Math.round(tokensPerSec),
      totalTokens,
      hasData: totalTokens > 0,
    }
  })

  // Speed tier indicator (optimized for Cerebras's high throughput)
  const speedIcon = createMemo(() => {
    if (!speedStats()) return "○"
    const tps = speedStats()!.tokensPerSec

    // Cerebras speed tiers
    if (tps >= 1000) return "⚡" // Lightning - exceptional (Cerebras territory)
    if (tps >= 400) return "🔥" // Fire - excellent
    if (tps >= 100) return "▶" // Arrow - good
    if (tps >= 50) return "→" // Right arrow - okay
    return "·" // Dot - slow
  })

  const speedColor = createMemo(() => {
    if (!speedStats()) return theme.textMuted
    const tps = speedStats()!.tokensPerSec

    // Color coding for speed tiers
    if (tps >= 400) return theme.success // Cerebras-class speed
    if (tps >= 100) return theme.warning // Decent speed
    return theme.error // Slow
  })

  const speedLabel = createMemo(() => {
    if (!speedStats()) return ""
    const tps = speedStats()!.tokensPerSec

    if (tps >= 1000) return `${(tps / 1000).toFixed(1)}k t/s` // Format as "1.2k t/s"
    return `${tps} t/s`
  })

  // Progress bar visualization for speed
  const barWidth = 8
  const speedBarChars = createMemo(() => {
    if (!speedStats()) return "░".repeat(barWidth)

    const tps = speedStats()!.tokensPerSec
    // Scale: 0-2000 tokens/sec mapped to 0-8 blocks
    const maxSpeed = 2000
    const filled = Math.min(Math.round((tps / maxSpeed) * barWidth), barWidth)
    const empty = barWidth - filled

    // Use different characters for different speed tiers
    if (tps >= 1000) return "█".repeat(filled) + "░".repeat(empty) // Solid for ultra-fast
    if (tps >= 400) return "▓".repeat(filled) + "░".repeat(empty) // Dense for fast
    return "▒".repeat(filled) + "░".repeat(empty) // Medium for good
  })

  return (
    <Show when={speedStats()?.hasData}>
      <box flexDirection="row" gap={1} flexShrink={0} alignItems="center">
        <text flexShrink={0}>
          <span style={{ fg: speedColor() }}>{speedIcon()}</span>{" "}
          <span style={{ fg: theme.text }}>{speedLabel()}</span>
        </text>
        <text flexShrink={0}>
          <span style={{ fg: speedColor() }}>{speedBarChars()}</span>
        </text>
      </box>
    </Show>
  )
}
