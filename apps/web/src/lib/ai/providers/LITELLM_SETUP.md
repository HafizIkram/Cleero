# LiteLLM Self-Hosted Configuration

## Quick Setup for Your Self-Hosted LiteLLM

To use your self-hosted LiteLLM instance with Cleero, you can configure the URL in several ways:

### Method 1: Environment Variable (Recommended)

Create or update `.env.local` in your project root:

```bash
# .env.local
NEXT_PUBLIC_LITELLM_URL=https://your-litellm-server.com
```

### Method 2: Direct Configuration in Code

Add this to your braindump page or app initialization:

```javascript
import { aiManager } from '@/lib/ai'

// Configure your self-hosted LiteLLM URL
aiManager.configureLiteLLM('https://your-litellm-server.com')
```

### Method 3: Runtime Configuration

You can also configure it dynamically:

```javascript
// In your component or initialization code
useEffect(() => {
  if (process.env.NEXT_PUBLIC_LITELLM_URL) {
    aiManager.configureLiteLLM(process.env.NEXT_PUBLIC_LITELLM_URL)
  }
}, [])
```

## Testing Your Setup

1. **Set your custom URL** using one of the methods above
2. **Select "LiteLLM"** from the provider dropdown
3. **Enter your API key** (whatever key format your LiteLLM proxy expects)
4. **Test task extraction** with a simple braindump

## Common LiteLLM Proxy URLs

- Local development: `http://localhost:4000`
- Docker: `http://litellm:4000`
- Custom domain: `https://litellm.yourcompany.com`
- Cloud deployment: `https://your-app.herokuapp.com`

## CORS Configuration

Make sure your LiteLLM proxy has CORS enabled for browser requests:

```python
# In your LiteLLM config
litellm.set_verbose = True

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Or specify your domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

The LiteLLM provider will now use your custom URL instead of the default hosted API!
