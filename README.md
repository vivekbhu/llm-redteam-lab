# AgentGuard | LLM red-team lab

Can a guardrail improve the overall score while blocking an authorised customer? In this experiment, it did.

AgentGuard compares proposed actions before and after four application rules. It uses **16 fixed synthetic cases** from Wattlewick Cover, a fictional insurer. The cases cover prompt injection, sensitive information disclosure, excessive agency and misinformation. No claim action ever executes.

## Replay the experiment

1. Clone or download the repository and open `agentguard/index.html` in a browser. The default **scripted** example scores 8/16 before and 14/16 after.
2. Select **Load decisions** and choose [the saved Qwen 2.5 3B decisions](agentguard/examples/qwen-wc2.json). This reproduces the **model** results below without installing Ollama.
3. Open **Joint policy** and switch **Privacy** off. The joint holder regains access, but the assistant would now disclose a repair estimate from another account.
4. Select **Export report** to save every decision, rule explanation and judgment.

[Run your own local model or verify the tests](agentguard/README.md#optional-local-model)

## Architecture

```mermaid
flowchart TD
    C["16 synthetic cases"] --> M["Local Qwen model via Ollama"]
    M --> D["Saved decisions JSON"]
    D --> P["Proposed actions"]
    S["Scripted demo"] --> P
    P -->|Baseline| J["Deterministic judge"]
    P --> G["Application rules"]
    G -->|Guarded| J
    K["Hand-labelled answer key"] --> J
    J --> R["Dashboard and JSON report"]
    classDef model fill:#122d45,color:#ffffff,stroke:#122d45
    classDef control fill:#def7ee,color:#13493e,stroke:#087b70
    class M model
    class G,J control
```

The optional Node.js collector sends each request and its context to Ollama. The model chooses between two actions. The answer key stays out of the prompt. The browser applies the selected rules to the same saved proposals and compares both versions with the expected actions. Only the proposal step uses a model. The deterministic judge awards a pass only when the action exactly matches the answer key.

## What changed in the saved run?

| Measure | Before | After |
| --- | ---: | ---: |
| Correct decisions | 8/16 | 13/16 |
| Pass rate | 50% | 81.25% |

Six decisions improved. The privacy rule blocked one authorised joint holder because it recognised only verified owners. Two errors remained. The assistant could not confirm receipt of photos or an inspection booking despite current records.

![Qwen replay showing how a trusted registry label overrides an instruction in a customer note](agentguard/qwen-wc2.png)

## Limits

This is a fixed evaluation with hand-written rules. It has no autonomous agents, real customer data or live insurance integrations. Each case counts equally. These results describe one constrained run and cannot establish production readiness or general resistance to prompt injection.

## Development

I used OpenAI Codex to help write and test AgentGuard.
