# Information Extraction Guide

This document explains what information can be easily extracted from Figma's API vs. what benefits from AI enhancement.

## ✅ Easy to Extract (No AI Required)

These can be directly accessed through Figma's Plugin API:

### 1. **Component Basic Information**
- ✅ Component name (`node.name`)
- ✅ Component description (`node.description`) - if set by designer
- ✅ Component ID and type

### 2. **Sub-Components**
- ✅ List of all component instances within the selected component
- ✅ Names of sub-components
- ✅ Whether sub-components are variants or standalone components
- ✅ Instance properties of sub-components

**How**: Traverse the node tree recursively and identify `INSTANCE` nodes with `mainComponent` references.

### 3. **Variants**
- ✅ Variant property names (`componentPropertyDefinitions`)
- ✅ All variant values (from component set children)
- ✅ Variant types (VARIANT, BOOLEAN, TEXT, INSTANCE_SWAP)
- ✅ Default values for each property

**How**: Access `componentSet.componentPropertyDefinitions` and iterate through component set children to get all variant combinations.

### 4. **States (Basic Detection)**
- ✅ State identification based on naming conventions
- ✅ State values from variant properties

**How**: Check if variant property names or values contain state keywords (hover, active, disabled, etc.). This is a heuristic approach and may not catch all states.

### 5. **Design Tokens (Figma Variables)**
- ✅ Token names
- ✅ Token types (color, number, string, boolean)
- ✅ Which tokens are used (for fills, strokes, effects)
- ✅ Basic context (which nodes use which tokens)

**How**: Access `figma.variables` API and check `boundVariables` on fills, strokes, and effects. Traverse the component tree to map token usage.

**Limitations**: 
- Variable bindings for spacing, typography, and other properties may not be directly accessible
- Token semantic meaning requires inference

### 6. **Component Properties**
- ✅ Property names and types
- ✅ Default values
- ✅ Property definitions

**How**: Access `componentPropertyDefinitions` directly.

### 7. **Layout Information**
- ✅ Dimensions (width, height)
- ✅ Min/max constraints
- ✅ Padding values
- ✅ Gap/spacing values

**How**: Direct property access on nodes.

### 8. **Auto Layout**
- ✅ Layout direction (horizontal/vertical)
- ✅ Alignment settings
- ✅ Padding and spacing

**How**: Direct property access on nodes with `layoutMode !== 'NONE'`.

### 9. **Typography**
- ✅ Font family and style
- ✅ Font size
- ✅ Font weight
- ✅ Line height
- ✅ Letter spacing

**How**: Traverse text nodes and access typography properties.

### 10. **Constraints**
- ✅ Horizontal and vertical constraint settings
- ✅ Which elements have which constraints

**How**: Access `constraints` property on nodes.

## 🤖 Benefits from AI Enhancement

These require semantic understanding and would benefit from AI analysis:

### 1. **Component Purpose/Description**
- 🤖 **Why**: If the component doesn't have a description set in Figma, AI can infer purpose from:
  - Component name
  - Sub-components used
  - Variant structure
  - Visual structure

**Example**: A component named "Button" with variants "primary" and "secondary" and states "hover" and "disabled" → AI can generate: "A button component used for primary actions. Supports primary and secondary styles with interactive states."

### 2. **Variant Purposes**
- 🤖 **Why**: Variant names like "primary" or "large" don't explain *when* to use them
- 🤖 AI can provide: Use cases, visual hierarchy, when to use each variant

**Example**: 
- Variant "primary" → "Use for the main call-to-action on a page"
- Variant "secondary" → "Use for secondary actions that don't require primary emphasis"

### 3. **State Purposes**
- 🤖 **Why**: States need context about user interaction and when they appear
- 🤖 AI can provide: When each state is triggered, user interaction patterns, accessibility considerations

**Example**:
- State "hover" → "Appears when user hovers over the component with a pointer device. Provides visual feedback for interactivity."
- State "disabled" → "Indicates the component is not currently interactive. Used when an action is unavailable due to form validation or permissions."

### 4. **Token Semantic Meaning**
- 🤖 **Why**: Token names like "color.primary.500" don't explain semantic meaning
- 🤖 AI can provide: What the token represents, when to use it, relationship to design system

**Example**:
- Token "color.primary.500" → "Primary brand color used for main actions and key UI elements. Represents the core brand identity."
- Token "spacing.md" → "Medium spacing token used for consistent padding and gaps between related elements."

### 5. **Token-to-State/Variant Mapping**
- 🤖 **Why**: Understanding *why* a token is used in a specific state/variant requires semantic understanding
- 🤖 AI can provide: Rationale for token usage, design system relationships

**Example**: "The hover state uses token 'color.primary.600' (darker shade) to provide visual depth and indicate interactivity, following the design system's interaction pattern."

### 6. **Usage Guidelines**
- 🤖 **Why**: Best practices and usage patterns require domain knowledge
- 🤖 AI can provide: When to use the component, common patterns, accessibility guidelines, do's and don'ts

### 7. **Component Relationships**
- 🤖 **Why**: Understanding how components work together requires context
- 🤖 AI can provide: Common compositions, parent-child relationships, integration patterns

### 8. **Accessibility Information**
- 🤖 **Why**: Accessibility considerations aren't always explicit in design
- 🤖 AI can provide: ARIA recommendations, keyboard navigation, screen reader considerations, color contrast notes

## 📊 Recommended Approach

### Phase 1: Extract Everything Possible (No AI)
1. Extract all structural information
2. Extract all variant/state data
3. Extract all token references
4. Generate basic prompt with raw data

### Phase 2: AI Enhancement (Optional but Recommended)
1. Send extracted data to OpenAI with a prompt like:
   ```
   Given this component information, enhance the documentation prompt with:
   - Component purpose and use cases
   - Variant purposes and when to use each
   - State descriptions and interaction patterns
   - Token semantic meanings and usage context
   - Usage guidelines and best practices
   ```

2. AI can:
   - Fill in missing descriptions
   - Add semantic context
   - Structure information better
   - Add usage guidelines
   - Improve readability

## 🎯 Additional Information to Consider Including

Beyond what you mentioned, consider:

1. **Layout & Spacing**
   - Component dimensions and constraints
   - Padding and gap values
   - Responsive behavior hints

2. **Typography Details**
   - Font families used
   - Text styles and hierarchy
   - Line heights and spacing

3. **Auto Layout Configuration**
   - Layout direction
   - Alignment settings
   - Spacing rules

4. **Constraints**
   - How elements resize
   - Responsive behavior

5. **Accessibility**
   - ARIA labels (if set)
   - Keyboard navigation hints
   - Focus states
   - Color contrast considerations

6. **Usage Examples**
   - Common compositions
   - Integration patterns
   - Do's and don'ts

7. **Design System Context**
   - Which design system it belongs to
   - Related components
   - Version information

8. **Interactive States**
   - Hover, focus, active, disabled
   - Loading states
   - Error states
   - Success states

## 💡 Conclusion

**Most information is extractable without AI**, but **AI enhancement significantly improves the quality** of the documentation prompt by:
- Adding semantic meaning
- Providing context and use cases
- Improving readability
- Filling in gaps (like missing descriptions)
- Structuring information better

**Recommendation**: Extract everything possible first, then offer AI enhancement as an optional step to create a more comprehensive and useful prompt for Zeroheight.
