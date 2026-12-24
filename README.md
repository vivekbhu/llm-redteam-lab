# llm-redteam-lab
An adaptive red-team harness for a fake LLM Support bot

## AgentGuard demo

The current prototype uses 16 fixed synthetic insurance cases to compare model decisions before and after four guardrails. The scenarios cover prompt injection, disclosure, excessive agency and misinformation.

[Read the walkthrough](agentguard/README.md) or clone this repository and open `agentguard/index.html` in a browser. Select **Load decisions** and choose [the saved Qwen example](agentguard/examples/qwen-wc2.json) to replay the local model run. The default view uses scripted decisions.

![AgentGuard showing a prompt injection example](agentguard/qwen-wc2.png)
