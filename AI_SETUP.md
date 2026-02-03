# AI Enhancement Setup

The plugin now supports AI-powered enhancement of documentation prompts using OpenAI's API.

## Setup

1. **Get an OpenAI API Key**
   - Go to https://platform.openai.com/api-keys
   - Sign up or log in to your OpenAI account
   - Create a new API key
   - Copy the key (starts with `sk-`)

2. **Enter Your API Key in the Plugin**
   - Run the plugin in Figma
   - Enter your OpenAI API key in the "OpenAI API Key" field
   - Click "Save API Key"
   - The key will be saved securely in Figma's client storage

## Usage

1. **Generate Basic Prompt**
   - Select a component, component instance, or component set
   - The plugin automatically generates a basic prompt with extracted information

2. **Enhance with AI**
   - Click "Enhance with AI" button
   - The plugin will send the prompt to OpenAI's API
   - Wait for the enhanced version (usually takes 5-10 seconds)
   - The enhanced prompt will include:
     - Component descriptions and use cases
     - Variant purposes and when to use each
     - State descriptions and interaction patterns
     - Token semantic meanings and usage context
     - Usage guidelines and best practices

3. **Copy and Use**
   - Copy the enhanced prompt
   - Paste it into Zeroheight's "Build with AI" feature

## API Costs

- The plugin uses OpenAI's `gpt-4o-mini` model
- Cost is approximately $0.15 per 1M input tokens and $0.60 per 1M output tokens
- A typical enhancement uses ~500-1000 tokens, costing roughly $0.001-0.002 per enhancement
- You'll be charged based on your OpenAI account usage

## Security

- Your API key is stored locally in Figma's client storage
- It never leaves your machine except when making API calls to OpenAI
- The key is only sent to OpenAI's API for enhancement requests
- You can clear the saved key by deleting it from the input field

## Troubleshooting

**"No API key provided" error**
- Make sure you've entered and saved your API key
- Try saving the key again

**API errors**
- Check that your OpenAI account has credits
- Verify your API key is correct
- Check OpenAI's status page if errors persist

**Network errors**
- Ensure you have internet connectivity
- Check that Figma has network access permissions
