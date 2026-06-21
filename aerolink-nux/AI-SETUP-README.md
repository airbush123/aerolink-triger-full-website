# AI Workspace Setup Guide (CommandCode.ai + DeepSeek)

This workspace is automated and pre-configured to use **VS Code Extensions (Roo Code, Cline, and Continue)** powered by the cost-effective **commandcode.ai** Provider API using **DeepSeek V4** models.

---

## 🛠️ Step 1: Update API Keys

Before starting, you must replace the placeholder `YOUR_COMMANDCODE_API_KEY` with your actual Command Code API key in both configuration files:

### 1. VS Code Settings (Roo Code / Cline)
Open [.vscode/settings.json](file:///c:/Users/Asus/.gemini/antigravity/scratch/aerolink-google/aerolink-nux/.vscode/settings.json) and replace the placeholder value in:
* `"cline.openAiApiKey"`
* `"roo-cline.openAiApiKey"`

### 2. Continue Extension Config
Open [.continue/config.json](file:///c:/Users/Asus/.gemini/antigravity/scratch/aerolink-google/aerolink-nux/.continue/config.json) and replace the placeholder value in the `"apiKey"` field under both models.

---

## 🚀 Step 2: Testing Your Connection

Once you have set the API keys, open VS Code in the `aerolink-nux` folder and perform these quick checks to ensure everything is connected and active:

### Testing Roo Code / Cline
1. Open the **Roo Code** or **Cline** panel in the VS Code sidebar.
2. Verify that **OpenAI Compatible** is selected as the provider.
3. Verify that the Model ID is set to `deepseek-v4-pro` (Reasoning model) or `deepseek-v4` (Standard model).
4. Send a test message:
   ```text
   Which number is larger: 9.11 or 9.9? Explain your reasoning.
   ```
5. **How to verify it's working**: DeepSeek Pro will showcase its reasoning steps (often utilizing complex chain-of-thought outputs) before correctly concluding that **9.9 is larger** (since $9.90 > 9.11$).

### Testing Continue Extension
1. Open the **Continue** panel in the sidebar.
2. Click the model dropdown selector at the bottom left of the chat box.
3. Select **DeepSeek V4 Pro (Reasoning)** or **DeepSeek V4 Base**.
4. Ask a coding question to verify:
   ```text
   Generate a basic Nuxt 4 route middleware template.
   ```
5. **How to verify it's working**: You should see the response generate successfully without any connection errors, confirming a valid handshake with `api.commandcode.ai`.

---

## 💡 Pro-Tips for Token Efficiency
* Use **DeepSeek V4 Pro** for complex tasks requiring high reasoning, debugging logic, or planning.
* Use **DeepSeek V4 Base** for standard coding generation, autocompletion, or quick modifications.
* Check your billing and token usage dashboard directly at [Command Code Studio](https://commandcode.ai).

---

## 🎁 Command Code Credit Stretch Deals

Here is the current value mapping of your **$10 Go credits** for different frontier models on Command Code:

| Model | Estimated Value per $10 Credit | Duration / Validity |
| :--- | :--- | :--- |
| **MiMo V2.5 Pro** | **~$50** of usage | Permanent |
| **DeepSeek V4 Pro** | **~$40** of usage | Permanent |
| **Nemotron 3 Ultra** | **~$23** of usage | Permanent |
| **Qwen 3.7 Max** | **~$20** of usage | Through June 22, 2026 |
| **MiniMax M3** | **~$20** of usage | Permanent |

