# LiteLLM Provider Documentation

## Overview

The LiteLLM provider allows you to use LiteLLM's unified API to access multiple AI models through a single interface. LiteLLM supports over 100+ LLMs including OpenAI, Anthropic, Google, Cohere, and many others.

## Setup Options

### Option 1: Self-Hosted LiteLLM (Recommended)

1. **Deploy LiteLLM**: Set up your own LiteLLM proxy server with CORS enabled
2. **Configure URL**: Use the configuration method to set your custom endpoint
3. **Enter API Key**: Input your LiteLLM API key or proxy key
4. **Start Braindumping**: Full access to all LiteLLM features

### Option 2: Hosted LiteLLM

1. **Get API Key**: Visit [LiteLLM](https://litellm.ai) to get your API key
2. **Note**: May have CORS limitations in browser environments
3. **Enter API Key**: Input your LiteLLM API key
4. **Start Braindumping**: Enter your thoughts and extract tasks

## Configuration for Self-Hosted

```javascript
import { configureLiteLLM } from '@/lib/ai/providers'

// Configure your self-hosted LiteLLM URL
configureLiteLLM('https://your-litellm-proxy.com')
```

## Features

- **Multiple Models**: Access to 100+ models through one API
- **Unified Interface**: Consistent API regardless of underlying model
- **Cost-Effective**: Often cheaper than direct provider APIs
- **Reliable**: Built-in retries and fallbacks
- **Fast**: Optimized routing and caching

## Supported Models

LiteLLM supports models from:

- OpenAI (GPT-4, GPT-3.5, etc.)
- Anthropic (Claude 3.5, Claude 3, etc.)
- Google (Gemini Pro, PaLM, etc.)
- Cohere (Command R+, etc.)
- Meta (Llama 3, etc.)
- And many more...

## Default Configuration

- **Model**: gpt-4o-mini (fast and cost-effective)
- **Temperature**: 0.1 (focused responses)
- **Max Tokens**: 4000
- **Top P**: 0.8

## API Endpoint

The provider uses the LiteLLM unified endpoint:

```
https://api.litellm.ai/chat/completions
```

## Error Handling

- **Invalid API Key**: Validates key before processing
- **Rate Limits**: Handles 429 errors gracefully
- **Network Issues**: Provides clear error messages
- **Model Availability**: Falls back to available models

## Cost Estimation

The provider estimates costs based on average LiteLLM pricing:

- Input: ~$1.50 per 1M tokens
- Output: ~$2.50 per 1M tokens (estimated 30% of input)

Actual costs may vary based on the specific model used.
