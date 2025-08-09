# LiteLLM Token Limit Troubleshooting

## Issue: "max_tokens or model output limit was reached"

If you encounter this error:

```
"litellm.BadRequestError: OpenAIException - Could not finish the message because max_tokens or model output limit was reached. Please try again with higher max_tokens.. Received Model Group=o3"
```

## Solutions

### 1. Automatic Fix Applied

The default `max_tokens` has been increased from 4000 to 8000 tokens to handle longer task extractions.

### 2. Manual Configuration (if needed)

If you still encounter token limits, you can increase the max tokens further:

```javascript
// In your browser console or application code
aiManager.configureLiteLLMTokens(12000) // Increase to 12000 tokens
```

### 3. Model-Specific Considerations

The error mentions "Model Group=o3" which suggests you're using the o3 model. Consider:

- **o3-mini**: Lower token limits but faster and cheaper
- **gpt-4o-mini**: Good balance of speed, cost, and token limits (recommended)
- **gpt-4**: Higher token limits but more expensive

### 4. Shorter Braindumps

If token limits persist, try:

- Breaking large braindumps into smaller chunks
- Removing unnecessary details from your input
- Focusing on the most important tasks first

### 5. Check Your LiteLLM Configuration

Ensure your self-hosted LiteLLM instance supports the token limits you're requesting:

```bash
# Check your LiteLLM configuration
curl -X POST "https://your-litellm-instance.com/chat/completions" \
  -H "Authorization: Bearer your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o-mini",
    "messages": [{"role": "user", "content": "test"}],
    "max_tokens": 8000
  }'
```

## Configuration Methods

### Set Custom URL (if using self-hosted):

```javascript
aiManager.configureLiteLLM('https://your-litellm-instance.com')
```

### Set Custom Token Limit:

```javascript
aiManager.configureLiteLLMTokens(16000) // Max recommended: 16000
```

### Combined Configuration:

```javascript
// Configure both URL and token limits
aiManager.configureLiteLLM('https://your-litellm-instance.com')
aiManager.configureLiteLLMTokens(12000)
```

## Error Handling

The provider now includes better error handling for token limit issues with helpful messages to guide you towards solutions.
