# Zeroheight Prompt Creator - Figma Plugin

A Figma plugin that automatically extracts component information and generates comprehensive documentation prompts for Zeroheight's "Build with AI" feature.

## What Does This Plugin Do?

This plugin bridges the gap between your Figma components and Zeroheight documentation. Instead of manually writing documentation prompts, it:

1. **Analyzes your Figma components** - Extracts all relevant information about components, variants, states, and design tokens
2. **Generates documentation prompts** - Creates structured prompts ready for Zeroheight's AI documentation builder
3. **Enhances with AI** (optional) - Uses OpenAI to add descriptions, use cases, and semantic meaning to make your documentation more comprehensive

## Why Use This Plugin?

- **Save Time**: Automatically extract component information instead of manually documenting
- **Consistency**: Ensures all components are documented with the same structure and detail level
- **Completeness**: Captures variants, states, tokens, and sub-components you might miss
- **Better Documentation**: AI enhancement adds context and use cases that make documentation more useful

## Features

### Core Extraction
- ✅ **Component Information**: Name, description, properties, and structure
- ✅ **Sub-Components**: Lists all reusable components used within the selected component
- ✅ **Variants**: Extracts all variant properties (size, style, hierarchy, etc.) and their values
- ✅ **States**: Identifies component states (hover, active, disabled, error, etc.) from variants
- ✅ **Design Tokens**: Maps Figma Variables to their usage contexts (which tokens are used in which states/variants)
- ✅ **Layout & Typography**: Extracts spacing, dimensions, font styles, and constraints
- ✅ **Auto Layout**: Captures layout direction, alignment, and spacing rules

### AI Enhancement (Optional)
- 🤖 **Component Descriptions**: Adds purpose and use cases if missing
- 🤖 **Variant Context**: Explains when and why to use each variant
- 🤖 **State Documentation**: Describes interaction patterns and when states appear
- 🤖 **Token Semantics**: Explains what tokens represent and their design system role
- 🤖 **Usage Guidelines**: Adds best practices and common patterns

## Installation

### Prerequisites
- Node.js and npm installed
- Figma Desktop app (plugins don't work in the browser)

### Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd plugin-zeroheight-prompt-creator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the plugin**
   ```bash
   npm run build
   ```

4. **Import into Figma**
   - Open Figma Desktop
   - Go to **Plugins** → **Development** → **Import plugin from manifest...**
   - Select the `manifest.json` file from this project

## Usage

### Basic Usage (Without AI)

1. **Select a component** in Figma:
   - A component (single component)
   - A component instance
   - A component set (recommended - captures all variants)

2. **Run the plugin**:
   - Go to **Plugins** → **Development** → **Zeroheight Prompt Creator**
   - Or use the keyboard shortcut if configured

3. **Review the generated prompt**:
   - The plugin automatically extracts all component information
   - Review the prompt in the plugin UI

4. **Copy and use**:
   - Click "Copy Prompt"
   - Paste into Zeroheight's "Build with AI" feature

### Enhanced Usage (With AI)

1. **Set up OpenAI API key**:
   - Get an API key from [OpenAI Platform](https://platform.openai.com/api-keys)
   - Enter it in the plugin UI
   - Click "Save API Key" (stored securely locally)

2. **Generate and enhance**:
   - Follow steps 1-3 from basic usage
   - Click "Enhance with AI"
   - Wait 5-10 seconds for AI enhancement
   - Review the enhanced prompt with added descriptions and context

3. **Copy and use**:
   - Copy the enhanced prompt
   - Use in Zeroheight's "Build with AI"

See [AI_SETUP.md](./AI_SETUP.md) for detailed AI setup instructions.

## What Information Gets Extracted?

### Component Structure
- Component name and description
- All sub-components used (with their properties)
- Component properties (variants, booleans, text fields)

### Variants & States
- All variant properties (e.g., Size, Style, Hierarchy)
- All variant values (e.g., Small, Medium, Large)
- Component states detected from variants (Default, Hover, Active, Disabled, Error, etc.)

### Design Tokens
- Figma Variables used in the component
- Token types (color, spacing, typography, etc.)
- Usage context (which states/variants use which tokens)

### Layout & Styling
- Dimensions and constraints
- Padding and spacing values
- Auto-layout configuration
- Typography styles (fonts, sizes, weights, line heights)
- Element constraints (how elements resize)

## Example Output

The plugin generates prompts like this:

```markdown
# Component Documentation: Button

## Component Overview
A primary action button component used for main user actions...

## Sub-Components
- **Icon** (component)
- **Loading Spinner** (component)

## Variants
### Size
Values: Small, Medium, Large
- **Small**: Use for compact spaces and secondary actions
- **Medium**: Default size for most use cases
- **Large**: Use for prominent call-to-action buttons

## States
- **Default**: Standard interactive state
- **Hover**: Appears on pointer hover, provides visual feedback
- **Active**: Pressed state, indicates user interaction
- **Disabled**: Non-interactive state, used when action is unavailable
- **Loading**: Shows progress indicator during async operations

## Design Tokens
### State: Default
- **semantic/color/button/primary** (color)
- **semantic/spacing/button/padding** (spacing)

### State: Hover
- **semantic/color/button/primary-hover** (color)
...
```

## AI Enhancement

The AI enhancement feature uses OpenAI's GPT-4o-mini model to:

- **Fill in missing descriptions** - Adds component purpose if not set in Figma
- **Add use cases** - Explains when to use each variant and state
- **Provide context** - Explains token meanings and design system relationships
- **Improve structure** - Organizes information for better readability
- **Add guidelines** - Includes best practices and common patterns

### Cost
- Uses OpenAI's `gpt-4o-mini` model (cost-effective)
- Typical enhancement: ~500-1000 tokens
- Cost: ~$0.001-0.002 per enhancement
- You pay only for what you use (charged to your OpenAI account)

### Privacy & Security
- API key stored locally in Figma (never sent to us)
- Only sent to OpenAI when you click "Enhance with AI"
- No data is stored or logged by the plugin
- Your component data stays private

## Technical Details

### Supported Figma Features
- Component sets and variants
- Figma Variables (design tokens)
- Component properties (variants, booleans, text, instance swaps)
- Auto layout
- Constraints
- Typography styles

### Limitations
- Variable bindings for some properties (spacing, typography) may not be fully accessible
- State detection relies on naming conventions (improved with AI)
- Some deeply nested component structures may not extract perfectly

### API Information

The plugin uses:
- **Figma Plugin API**: For component extraction
- **OpenAI API**: For prompt enhancement (optional, requires API key)

## Development

### Build
```bash
npm run build
```

### Watch Mode (for development)
```bash
npm run watch
```

### Project Structure
```
├── code.ts          # Main plugin code (runs in Figma sandbox)
├── ui.html          # Plugin UI
├── manifest.json     # Plugin manifest
├── tsconfig.json     # TypeScript configuration
└── package.json      # Dependencies
```

## Troubleshooting

### Plugin doesn't extract information
- Make sure you've selected a component, component instance, or component set
- Check that the component has variants/states if you're expecting that information

### AI enhancement fails
- Verify your OpenAI API key is correct
- Check that your OpenAI account has credits
- Ensure you have internet connectivity
- See [AI_SETUP.md](./AI_SETUP.md) for more troubleshooting

### Missing design tokens
- Ensure tokens are set up as Figma Variables
- Check that variables are bound to component properties (fills, strokes, etc.)
- Some token types may not be fully accessible via the API

## Contributing

Contributions welcome! Please feel free to submit issues or pull requests.

## License

MIT License - feel free to use and modify as needed.

## Support

For issues, questions, or feature requests, please open an issue on GitHub.

---

**Made for designers and developers who want better component documentation, faster.**
