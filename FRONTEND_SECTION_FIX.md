# Frontend Section Error Fix

## Problem
You're getting a foreign key constraint error because you're using Section ID `1` which doesn't exist.

## Solution
Use Section ID `279` which is the valid Frontend Development section.

## How to Fix

### Option 1: Update Your Component Usage
```tsx
// ❌ Wrong - causes foreign key error
<FrontendSection sectionId={1} isStudent={false} />

// ✅ Correct - uses valid section ID
<FrontendSection sectionId={279} isStudent={false} />
```

### Option 2: Use the Test Component
Import and use the pre-configured test component:
```tsx
import FrontendTestPage from './components/FrontendTestPage';

// This component already uses the correct section ID (279)
<FrontendTestPage />
```

### Option 3: Use the Demo Component
```tsx
import FrontendSectionDemo from './components/FrontendSectionDemo';

// Shows both admin and student views with correct section ID
<FrontendSectionDemo />
```

## Available Frontend Sections
- **Section ID: 279** - "Frontend Development" (Type: frontend)

## Verification
The component now includes:
1. **Validation**: Warns if you use Section ID 1
2. **Error Handling**: Shows helpful message for foreign key errors
3. **Visual Warning**: Yellow banner when wrong section ID is used

## Quick Test
1. Use `<FrontendSection sectionId={279} isStudent={false} />`
2. Fill out the form
3. Click "Create Question"
4. Should work without foreign key errors