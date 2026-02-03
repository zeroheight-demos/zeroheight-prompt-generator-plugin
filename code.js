"use strict";
// This file runs in the Figma plugin sandbox
// Main function to extract component information
function extractComponentInfo(node) {
    // Handle component sets
    if (node.type === 'COMPONENT_SET') {
        return extractComponentSetInfo(node);
    }
    // Handle components and instances
    const componentNode = node.type === 'COMPONENT' ? node : node.mainComponent;
    if (!componentNode) {
        throw new Error('Selected node is not a component, component instance, or component set');
    }
    return {
        name: componentNode.name,
        description: componentNode.description || '',
        subComponents: extractSubComponents(node),
        variants: extractVariants(componentNode),
        states: extractStates(componentNode),
        tokens: extractTokens(node),
        properties: extractProperties(componentNode),
        layout: extractLayoutInfo(node),
        typography: extractTypographyInfo(node),
        constraints: extractConstraints(node),
        autoLayout: extractAutoLayout(node)
    };
}
// Extract information from a component set
function extractComponentSetInfo(componentSet) {
    // Use the first component in the set for structural information
    const firstComponent = componentSet.children.find(child => child.type === 'COMPONENT');
    if (!firstComponent) {
        throw new Error('Component set has no components');
    }
    return {
        name: componentSet.name,
        description: componentSet.description || firstComponent.description || '',
        subComponents: extractSubComponents(firstComponent),
        variants: extractVariantsFromSet(componentSet),
        states: extractStatesFromSet(componentSet),
        tokens: extractTokens(firstComponent),
        properties: extractPropertiesFromSet(componentSet),
        layout: extractLayoutInfo(firstComponent),
        typography: extractTypographyInfo(firstComponent),
        constraints: extractConstraints(firstComponent),
        autoLayout: extractAutoLayout(firstComponent)
    };
}
// Extract sub-components used in this component
function extractSubComponents(node) {
    const subComponents = [];
    const seen = new Set();
    function traverse(n) {
        if (n.type === 'INSTANCE' && n.mainComponent) {
            const mainComponent = n.mainComponent;
            const isVariant = mainComponent.parent && mainComponent.parent.type === 'COMPONENT_SET';
            // Skip variant instances - we only want actual reusable components
            // Use the component set ID as the key to group variants together
            const key = isVariant && mainComponent.parent.type === 'COMPONENT_SET'
                ? mainComponent.parent.id
                : mainComponent.id;
            if (!seen.has(key)) {
                seen.add(key);
                // Get properties from component set if it's a variant, otherwise from the component itself
                let instanceProperties = undefined;
                if (isVariant && mainComponent.parent.type === 'COMPONENT_SET') {
                    // For variant components, get properties from the parent component set
                    const componentSet = mainComponent.parent;
                    if (componentSet.componentPropertyDefinitions) {
                        instanceProperties = Object.entries(componentSet.componentPropertyDefinitions).map(([name, def]) => ({
                            name: cleanPropertyName(name),
                            type: def.type,
                            defaultValue: def.defaultValue != null ? def.defaultValue.toString() : undefined
                        }));
                    }
                    // Use the component set name, not the variant name
                    subComponents.push({
                        name: componentSet.name,
                        type: 'component',
                        instanceProperties: instanceProperties
                    });
                }
                else {
                    // For non-variant components, get properties directly
                    if (mainComponent.componentPropertyDefinitions) {
                        instanceProperties = Object.entries(mainComponent.componentPropertyDefinitions).map(([name, def]) => ({
                            name: cleanPropertyName(name),
                            type: def.type,
                            defaultValue: def.defaultValue != null ? def.defaultValue.toString() : undefined
                        }));
                    }
                    subComponents.push({
                        name: mainComponent.name,
                        type: 'component',
                        instanceProperties: instanceProperties
                    });
                }
            }
        }
        if ('children' in n) {
            n.children.forEach(child => traverse(child));
        }
    }
    traverse(node);
    return subComponents;
}
// Clean property names by removing Figma's internal IDs (e.g., "Label#52:2" -> "Label")
function cleanPropertyName(name) {
    // Remove Figma's internal ID format: #number:number
    return name.replace(/#\d+:\d+$/, '');
}
// Extract variant information from a component set directly
function extractVariantsFromSet(componentSet) {
    const variants = [];
    const properties = componentSet.componentPropertyDefinitions;
    if (properties) {
        Object.entries(properties).forEach(([propertyName, propertyDef]) => {
            if (propertyDef.type === 'VARIANT') {
                const values = [];
                const purposes = [];
                // Get all variant values from component set children
                componentSet.children.forEach(child => {
                    if (child.type === 'COMPONENT') {
                        const variantValue = child.variantProperties && child.variantProperties[propertyName];
                        if (variantValue && !values.includes(variantValue)) {
                            values.push(variantValue);
                        }
                    }
                });
                // Try to infer if this is a state variant
                const isState = isStateProperty(propertyName, values);
                variants.push({
                    property: cleanPropertyName(propertyName),
                    values: values,
                    purposes: purposes, // Will be enhanced with AI if needed
                    isState: isState
                });
            }
            else if (propertyDef.type === 'BOOLEAN') {
                variants.push({
                    property: cleanPropertyName(propertyName),
                    values: ['true', 'false'],
                    purposes: [],
                    isState: false
                });
            }
            else if (propertyDef.type === 'TEXT') {
                variants.push({
                    property: cleanPropertyName(propertyName),
                    values: [],
                    purposes: [],
                    isState: false
                });
            }
        });
    }
    return variants;
}
// Extract variant information
function extractVariants(componentNode) {
    // Check if this component is part of a component set
    if (componentNode.parent && componentNode.parent.type === 'COMPONENT_SET') {
        return extractVariantsFromSet(componentNode.parent);
    }
    return [];
}
// Extract states from a component set directly
function extractStatesFromSet(componentSet) {
    const states = [];
    const properties = componentSet.componentPropertyDefinitions;
    if (properties) {
        Object.entries(properties).forEach(([propertyName, propertyDef]) => {
            if (propertyDef.type === 'VARIANT') {
                const values = [];
                componentSet.children.forEach(child => {
                    if (child.type === 'COMPONENT') {
                        const variantValue = child.variantProperties && child.variantProperties[propertyName];
                        if (variantValue && !values.includes(variantValue)) {
                            values.push(variantValue);
                        }
                    }
                });
                // Check if this property represents states
                if (isStateProperty(propertyName, values)) {
                    values.forEach(value => {
                        states.push({
                            name: value,
                            variantProperty: propertyName,
                            variantValue: value,
                            purpose: '' // Will be enhanced with AI if needed
                        });
                    });
                }
            }
        });
    }
    return states;
}
// Extract states (typically variant properties that represent states)
function extractStates(componentNode) {
    if (componentNode.parent && componentNode.parent.type === 'COMPONENT_SET') {
        return extractStatesFromSet(componentNode.parent);
    }
    return [];
}
// Extract design tokens (Figma Variables) used in the component
function extractTokens(node) {
    const tokens = [];
    const tokenMap = new Map();
    function traverse(n, context = '') {
        // Check for variables (design tokens)
        if ('fills' in n && n.fills !== figma.mixed) {
            n.fills.forEach(fill => {
                if (fill.type === 'SOLID' && 'boundVariables' in fill && fill.boundVariables) {
                    Object.entries(fill.boundVariables).forEach(([property, variable]) => {
                        const variableObj = figma.variables.getVariableById(variable.id);
                        const varCollection = variableObj ? variableObj.variableCollectionId : null;
                        const collection = varCollection ? figma.variables.getVariableCollectionById(varCollection) : null;
                        if (collection && variableObj) {
                            const varName = variableObj.name || 'Unknown';
                            const key = `${varName}-fill`;
                            if (!tokenMap.has(key)) {
                                tokenMap.set(key, {
                                    name: varName,
                                    type: 'color',
                                    value: '',
                                    usedIn: [],
                                    context: context || 'base'
                                });
                            }
                            const token = tokenMap.get(key);
                            if (!token.usedIn.includes(context || 'base')) {
                                token.usedIn.push(context || 'base');
                            }
                        }
                    });
                }
            });
        }
        // Check for typography tokens
        if ('fontName' in n && n.fontName !== figma.mixed) {
            // Font size might be bound to a variable
            if ('fontSize' in n && typeof n.fontSize === 'number') {
                // Check if fontSize is bound to a variable (this requires checking resolvedType)
                // Note: Figma API doesn't directly expose variable bindings for all properties
            }
        }
        // Check for spacing tokens
        if ('paddingLeft' in n || 'paddingRight' in n || 'paddingTop' in n || 'paddingBottom' in n) {
            // Similar check for spacing variables
        }
        // Traverse children with context
        if ('children' in n) {
            const newContext = getContextForNode(n, context);
            n.children.forEach(child => traverse(child, newContext));
        }
    }
    traverse(node);
    return Array.from(tokenMap.values());
}
// Helper to determine if a variant property represents states
function isStateProperty(propertyName, values) {
    const stateKeywords = ['state', 'status', 'hover', 'active', 'disabled', 'focus', 'loading', 'error', 'success'];
    const lowerName = propertyName.toLowerCase();
    if (stateKeywords.some(keyword => lowerName.includes(keyword))) {
        return true;
    }
    const lowerValues = values.map(v => v.toLowerCase());
    const stateValues = ['hover', 'active', 'disabled', 'focus', 'loading', 'error', 'success', 'default', 'pressed'];
    return lowerValues.some(v => stateValues.includes(v));
}
// Get context for a node (e.g., which variant/state it's in)
function getContextForNode(node, parentContext) {
    if (node.type === 'INSTANCE' && node.variantProperties) {
        const variantStr = Object.entries(node.variantProperties)
            .map(([key, value]) => `${cleanPropertyName(key)}=${value}`)
            .join(', ');
        return parentContext ? `${parentContext}, ${variantStr}` : variantStr;
    }
    return parentContext;
}
// Parse context string to extract states and variants
function parseContext(context) {
    const states = [];
    const variants = [];
    if (!context || context === 'base') {
        return { states, variants };
    }
    // Parse format like "State=Default, Size=XSmall" or "State:Default, Size:XSmall"
    const parts = context.split(',').map(s => s.trim());
    parts.forEach(part => {
        const [key, value] = part.split(/[=:]/).map(s => s.trim());
        if (key && value) {
            const cleanKey = cleanPropertyName(key);
            // Check if this looks like a state property
            const stateKeywords = ['state', 'status'];
            const stateValues = ['hover', 'active', 'disabled', 'focus', 'loading', 'error', 'success', 'default', 'pressed', 'incomplete', 'complete', 'read only'];
            const isState = stateKeywords.some(kw => cleanKey.toLowerCase().includes(kw)) ||
                stateValues.includes(value.toLowerCase());
            if (isState) {
                states.push(value);
            }
            else {
                variants.push(`${cleanKey}=${value}`);
            }
        }
    });
    return { states, variants };
}
// Extract component properties from a component set
function extractPropertiesFromSet(componentSet) {
    const properties = [];
    if (componentSet.componentPropertyDefinitions) {
        Object.entries(componentSet.componentPropertyDefinitions).forEach(([name, def]) => {
            properties.push({
                name: cleanPropertyName(name),
                type: def.type,
                defaultValue: def.defaultValue != null ? def.defaultValue.toString() : undefined
            });
        });
    }
    return properties;
}
// Extract component properties
function extractProperties(componentNode) {
    const properties = [];
    // Check if this is a variant component (part of a component set)
    // If so, get properties from the parent component set instead
    if (componentNode.parent && componentNode.parent.type === 'COMPONENT_SET') {
        return extractPropertiesFromSet(componentNode.parent);
    }
    // For non-variant components, get properties directly
    if (componentNode.componentPropertyDefinitions) {
        Object.entries(componentNode.componentPropertyDefinitions).forEach(([name, def]) => {
            properties.push({
                name: cleanPropertyName(name),
                type: def.type,
                defaultValue: def.defaultValue != null ? def.defaultValue.toString() : undefined
            });
        });
    }
    return properties;
}
// Extract layout information
function extractLayoutInfo(node) {
    if (!('width' in node) || !('height' in node)) {
        return undefined;
    }
    const layout = {
        width: node.width,
        height: node.height
    };
    if ('minWidth' in node && typeof node.minWidth === 'number') {
        layout.minWidth = node.minWidth;
    }
    if ('minHeight' in node && typeof node.minHeight === 'number') {
        layout.minHeight = node.minHeight;
    }
    if ('maxWidth' in node && typeof node.maxWidth === 'number') {
        layout.maxWidth = node.maxWidth;
    }
    if ('maxHeight' in node && typeof node.maxHeight === 'number') {
        layout.maxHeight = node.maxHeight;
    }
    // Extract padding if available
    if ('paddingLeft' in node || 'paddingRight' in node || 'paddingTop' in node || 'paddingBottom' in node) {
        layout.padding = {};
        if ('paddingLeft' in node && typeof node.paddingLeft === 'number') {
            layout.padding.left = node.paddingLeft;
        }
        if ('paddingRight' in node && typeof node.paddingRight === 'number') {
            layout.padding.right = node.paddingRight;
        }
        if ('paddingTop' in node && typeof node.paddingTop === 'number') {
            layout.padding.top = node.paddingTop;
        }
        if ('paddingBottom' in node && typeof node.paddingBottom === 'number') {
            layout.padding.bottom = node.paddingBottom;
        }
    }
    // Extract gap if available
    if ('itemSpacing' in node && typeof node.itemSpacing === 'number') {
        layout.gap = node.itemSpacing;
    }
    return layout;
}
// Extract typography information (grouped by style)
function extractTypographyInfo(node) {
    const typographyMap = new Map();
    function traverse(n) {
        if ('fontName' in n && n.fontName !== figma.mixed && 'fontSize' in n && typeof n.fontSize === 'number') {
            const fontName = n.fontName;
            const fontSize = n.fontSize;
            const fontWeight = ('fontWeight' in n && typeof n.fontWeight === 'number') ? n.fontWeight : 400;
            // Create a key for grouping similar typography styles
            const fontFamily = `${fontName.family} ${fontName.style}`;
            const lineHeight = ('lineHeight' in n && n.lineHeight !== figma.mixed && typeof n.lineHeight === 'object' && 'value' in n.lineHeight)
                ? n.lineHeight.value
                : null;
            const key = `${fontFamily}-${fontSize}-${fontWeight}-${lineHeight || 'auto'}`;
            if (!typographyMap.has(key)) {
                const info = {
                    element: `${fontSize}px / ${fontWeight}`,
                    fontFamily: fontFamily,
                    fontSize: fontSize,
                    fontWeight: fontWeight
                };
                if (lineHeight) {
                    info.lineHeight = lineHeight;
                }
                if ('letterSpacing' in n && n.letterSpacing !== figma.mixed) {
                    if (typeof n.letterSpacing === 'object' && 'value' in n.letterSpacing) {
                        info.letterSpacing = n.letterSpacing.value;
                    }
                }
                typographyMap.set(key, info);
            }
        }
        if ('children' in n) {
            n.children.forEach(child => traverse(child));
        }
    }
    traverse(node);
    return Array.from(typographyMap.values());
}
// Extract constraint information (only unique patterns, skip internal/frame elements)
function extractConstraints(node) {
    const constraints = [];
    const constraintPatterns = new Set();
    function traverse(n) {
        // Skip internal frames and elements that aren't meaningful for documentation
        const name = n.name || '';
        const skipPatterns = ['Frame', 'Vector', 'Ellipse', 'Group', 'Container'];
        const shouldSkip = skipPatterns.some(pattern => name.includes(pattern)) &&
            !name.includes('.') && // Keep elements with semantic names like ".Input element"
            name.split(' ').length < 3; // Skip simple frame names
        if (!shouldSkip && 'constraints' in n && n.constraints) {
            const horizontal = n.constraints.horizontal === 'MIN' ? 'left' :
                n.constraints.horizontal === 'MAX' ? 'right' :
                    n.constraints.horizontal === 'CENTER' ? 'center' :
                        n.constraints.horizontal === 'STRETCH' ? 'stretch' : 'none';
            const vertical = n.constraints.vertical === 'MIN' ? 'top' :
                n.constraints.vertical === 'MAX' ? 'bottom' :
                    n.constraints.vertical === 'CENTER' ? 'center' :
                        n.constraints.vertical === 'STRETCH' ? 'stretch' : 'none';
            const pattern = `${horizontal}-${vertical}`;
            // Only add if it's a unique constraint pattern or a semantically named element
            if (!constraintPatterns.has(pattern) || name.includes('.') || name.includes('/')) {
                constraintPatterns.add(pattern);
                constraints.push({
                    element: name,
                    horizontal: horizontal,
                    vertical: vertical
                });
            }
        }
        if ('children' in n) {
            n.children.forEach(child => traverse(child));
        }
    }
    traverse(node);
    // Limit to most important constraints (semantically named elements)
    const important = constraints.filter(c => c.element.includes('.') || c.element.includes('/'));
    return important.length > 0 ? important : constraints.slice(0, 10); // Limit to 10 if no semantic names
}
// Extract auto-layout information
function extractAutoLayout(node) {
    if ('layoutMode' in node && node.layoutMode !== 'NONE') {
        return {
            layoutMode: node.layoutMode,
            primaryAxisAlignItems: node.primaryAxisAlignItems || 'MIN',
            counterAxisAlignItems: node.counterAxisAlignItems || 'MIN',
            paddingLeft: node.paddingLeft,
            paddingRight: node.paddingRight,
            paddingTop: node.paddingTop,
            paddingBottom: node.paddingBottom,
            itemSpacing: node.itemSpacing
        };
    }
    return undefined;
}
// Generate the prompt for Zeroheight
function generatePrompt(info, useAI = false) {
    let prompt = `# Component Documentation: ${info.name}\n\n`;
    // Component description
    if (info.description) {
        prompt += `## Component Overview\n${info.description}\n\n`;
    }
    else {
        prompt += `## Component Overview\n[Component description will be generated]\n\n`;
    }
    // Sub-components
    if (info.subComponents.length > 0) {
        prompt += `## Sub-Components\n`;
        info.subComponents.forEach(sub => {
            prompt += `- **${sub.name}**`;
            if (sub.instanceProperties && sub.instanceProperties.length > 0) {
                const propNames = sub.instanceProperties.map(p => p.name).join(', ');
                prompt += ` (Properties: ${propNames})`;
            }
            prompt += `\n`;
        });
        prompt += `\n`;
    }
    // Variants
    if (info.variants.length > 0) {
        prompt += `## Variants\n`;
        info.variants.forEach(variant => {
            if (!variant.isState) {
                prompt += `### ${variant.property}\n`;
                prompt += `Values: ${variant.values.join(', ')}\n`;
                if (variant.purposes.length > 0) {
                    prompt += `Purposes: ${variant.purposes.join(', ')}\n`;
                }
                prompt += `\n`;
            }
        });
    }
    // States
    if (info.states.length > 0) {
        prompt += `## States\n`;
        info.states.forEach(state => {
            prompt += `- **${state.name}**: ${state.purpose || '[Purpose to be determined]'}\n`;
        });
        prompt += `\n`;
    }
    // Tokens - group by usage context
    if (info.tokens.length > 0) {
        prompt += `## Design Tokens\n\n`;
        // Group tokens by their usage contexts
        const tokenGroups = new Map();
        info.tokens.forEach(token => {
            const contexts = token.usedIn.length > 0 ? token.usedIn : [token.context || 'base'];
            contexts.forEach(ctx => {
                const parsed = parseContext(ctx);
                const groupKey = parsed.states.length > 0
                    ? `State: ${parsed.states.join(', ')}`
                    : parsed.variants.length > 0
                        ? `Variant: ${parsed.variants.join(', ')}`
                        : 'Base';
                if (!tokenGroups.has(groupKey)) {
                    tokenGroups.set(groupKey, []);
                }
                tokenGroups.get(groupKey).push(token);
            });
        });
        // Output tokens grouped by context
        tokenGroups.forEach((tokens, context) => {
            // Deduplicate tokens in this context
            const uniqueTokens = Array.from(new Map(tokens.map(t => [t.name, t])).values());
            prompt += `### ${context}\n`;
            uniqueTokens.forEach(token => {
                prompt += `- **${token.name}** (${token.type})\n`;
            });
            prompt += `\n`;
        });
    }
    // Properties
    if (info.properties.length > 0) {
        prompt += `## Component Properties\n`;
        info.properties.forEach(prop => {
            prompt += `- **${prop.name}** (${prop.type})`;
            if (prop.defaultValue) {
                prompt += `: ${prop.defaultValue}`;
            }
            prompt += `\n`;
        });
        prompt += `\n`;
    }
    // Layout
    if (info.layout) {
        prompt += `## Layout\n`;
        if (info.layout.width)
            prompt += `- Width: ${info.layout.width}px\n`;
        if (info.layout.height)
            prompt += `- Height: ${info.layout.height}px\n`;
        if (info.layout.minWidth)
            prompt += `- Min Width: ${info.layout.minWidth}px\n`;
        if (info.layout.minHeight)
            prompt += `- Min Height: ${info.layout.minHeight}px\n`;
        if (info.layout.maxWidth)
            prompt += `- Max Width: ${info.layout.maxWidth}px\n`;
        if (info.layout.maxHeight)
            prompt += `- Max Height: ${info.layout.maxHeight}px\n`;
        if (info.layout.padding) {
            const p = info.layout.padding;
            const paddingValues = [];
            if (p.top !== undefined)
                paddingValues.push(`top: ${p.top}px`);
            if (p.right !== undefined)
                paddingValues.push(`right: ${p.right}px`);
            if (p.bottom !== undefined)
                paddingValues.push(`bottom: ${p.bottom}px`);
            if (p.left !== undefined)
                paddingValues.push(`left: ${p.left}px`);
            if (paddingValues.length > 0) {
                prompt += `- Padding: ${paddingValues.join(', ')}\n`;
            }
        }
        if (info.layout.gap)
            prompt += `- Gap: ${info.layout.gap}px\n`;
        prompt += `\n`;
    }
    // Auto Layout
    if (info.autoLayout) {
        prompt += `## Auto Layout\n`;
        prompt += `- Direction: ${info.autoLayout.layoutMode}\n`;
        prompt += `- Primary Axis Alignment: ${info.autoLayout.primaryAxisAlignItems}\n`;
        prompt += `- Counter Axis Alignment: ${info.autoLayout.counterAxisAlignItems}\n`;
        if (info.autoLayout.itemSpacing) {
            prompt += `- Item Spacing: ${info.autoLayout.itemSpacing}px\n`;
        }
        prompt += `\n`;
    }
    // Typography (grouped by style)
    if (info.typography && info.typography.length > 0) {
        prompt += `## Typography Styles\n`;
        info.typography.forEach(typography => {
            prompt += `- **${typography.element}**: `;
            const parts = [];
            if (typography.fontFamily)
                parts.push(typography.fontFamily);
            if (typography.fontSize)
                parts.push(`${typography.fontSize}px`);
            if (typography.fontWeight && typography.fontWeight !== 400)
                parts.push(`weight ${typography.fontWeight}`);
            if (typography.lineHeight)
                parts.push(`line-height ${Math.round(typography.lineHeight)}%`);
            prompt += parts.join(', ') + `\n`;
        });
        prompt += `\n`;
    }
    // Constraints (only show if meaningful)
    if (info.constraints && info.constraints.length > 0 && info.constraints.length <= 15) {
        prompt += `## Constraints\n`;
        info.constraints.forEach(constraint => {
            prompt += `- **${constraint.element}**: ${constraint.horizontal} (horizontal), ${constraint.vertical} (vertical)\n`;
        });
        prompt += `\n`;
    }
    return prompt;
}
// Main plugin code
figma.on('run', async () => {
    // Load saved API key
    const apiKey = await figma.clientStorage.getAsync('openai_api_key');
    figma.ui.postMessage({
        type: 'api-key-loaded',
        key: apiKey || ''
    });
    const selection = figma.currentPage.selection;
    if (selection.length === 0) {
        figma.notify('Please select a component, component instance, or component set');
        figma.closePlugin();
        return;
    }
    const node = selection[0];
    if (node.type !== 'COMPONENT' && node.type !== 'INSTANCE' && node.type !== 'COMPONENT_SET') {
        figma.notify('Please select a component, component instance, or component set');
        figma.closePlugin();
        return;
    }
    try {
        const componentInfo = extractComponentInfo(node);
        const prompt = generatePrompt(componentInfo);
        // Send to UI
        figma.ui.postMessage({
            type: 'component-info',
            data: componentInfo,
            prompt: prompt
        });
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        figma.notify(`Error: ${errorMessage}`);
        figma.closePlugin();
    }
});
// Handle messages from UI
figma.ui.onmessage = async (msg) => {
    if (msg.type === 'get-api-key') {
        const apiKey = await figma.clientStorage.getAsync('openai_api_key');
        figma.ui.postMessage({
            type: 'api-key-loaded',
            key: apiKey || ''
        });
    }
    if (msg.type === 'save-api-key') {
        await figma.clientStorage.setAsync('openai_api_key', msg.key);
        figma.ui.postMessage({
            type: 'api-key-saved'
        });
    }
    if (msg.type === 'enhance-with-ai') {
        const apiKey = msg.apiKey || await figma.clientStorage.getAsync('openai_api_key');
        if (!apiKey) {
            figma.ui.postMessage({
                type: 'enhance-error',
                error: 'No API key provided. Please enter your OpenAI API key.'
            });
            return;
        }
        try {
            const enhancedPrompt = await enhancePromptWithAI(msg.currentPrompt, apiKey);
            figma.ui.postMessage({
                type: 'enhanced-prompt',
                prompt: enhancedPrompt
            });
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            figma.ui.postMessage({
                type: 'enhance-error',
                error: errorMessage
            });
        }
    }
    if (msg.type === 'close') {
        figma.closePlugin();
    }
};
// Enhance prompt with OpenAI
async function enhancePromptWithAI(prompt, apiKey) {
    const systemPrompt = `You are a technical documentation expert specializing in design system documentation. Your task is to enhance component documentation prompts for Zeroheight's "Build with AI" feature.

Your goal is to:
1. Add clear, concise descriptions for components, variants, and states
2. Explain the purpose and use cases for each variant and state
3. Provide semantic meaning for design tokens and explain their usage context
4. Add usage guidelines and best practices
5. Improve the overall structure and readability

Keep the markdown format and structure intact. Add descriptions where they're missing or marked as "[Purpose to be determined]" or "[Component description will be generated]". Be concise but informative.`;
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: systemPrompt
                },
                {
                    role: 'user',
                    content: `Please enhance this component documentation prompt:\n\n${prompt}`
                }
            ],
            temperature: 0.7,
            max_tokens: 2000
        })
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = (errorData.error && errorData.error.message)
            ? errorData.error.message
            : `OpenAI API error: ${response.status} ${response.statusText}`;
        throw new Error(errorMessage);
    }
    const data = await response.json();
    const choices = data.choices;
    const enhancedContent = (choices && choices[0] && choices[0].message && choices[0].message.content)
        ? choices[0].message.content
        : null;
    if (!enhancedContent) {
        throw new Error('No response from OpenAI API');
    }
    return enhancedContent;
}
// Show UI
figma.showUI(__html__, { width: 600, height: 900 });
