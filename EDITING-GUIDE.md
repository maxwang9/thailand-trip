# How to Edit Your Thailand Trip Website

## Unlocking Edit Mode

1. Click the **"Unlock to Edit"** button in the top-right corner
2. Enter password: **`thai`**
3. The button will turn green and say "Lock Editing"
4. Now you can edit!

## Editing the Overview Tab

When in edit mode, you can click on any white box in the Overview tab and edit the text directly.

### How to Add Bullet Points

When editing a section, you can add bullet points using HTML tags:

**Option 1: Add to existing list**
```html
<ul>
    <li><strong>Grand Palace</strong> - Touristy but worth it</li>
    <li><strong>Wat Pho</strong> - That massive reclining Buddha</li>
    <li><strong>Your New Item</strong> - Add your description here</li>
</ul>
```

**Option 2: Create a new bullet list**
```html
<p><strong>Title of your list:</strong></p>
<ul>
    <li><strong>First item</strong> - Description</li>
    <li><strong>Second item</strong> - Description</li>
    <li><strong>Third item</strong> - Description</li>
</ul>
```

### Tips for Editing

- **Bold text**: Wrap in `<strong>` tags like `<strong>This is bold</strong>`
- **New paragraph**: Wrap in `<p>` tags like `<p>This is a paragraph</p>`
- **Line break**: Use `<br>` for a single line break
- **Bullet points**: Use `<ul>` and `<li>` tags as shown above

### Example: Adding a New Section

```html
<p><strong>New things to try:</strong></p>
<ul>
    <li><strong>Item 1</strong> - Your description</li>
    <li><strong>Item 2</strong> - Your description</li>
</ul>
```

## Editing Other Tabs

- **Itinerary**: Use the "Add Day" and "Add Activity" buttons
- **Food**: Use "Add Category" and "Add Item" buttons  
- **Packing List**: Use "Add Category" and checkboxes
- **To-Do List**: Use "Add Task" button
- **Costs**: Use "Add Expense" button

## Saving Your Changes

- Changes save automatically when you click outside the edit box
- To lock editing again, click the green "Lock Editing" button
- All changes are saved to your browser's localStorage (or Firebase if configured)

## Need Help?

- The Thai Phrases tab is for reference only (not editable)
- Password: **`thai`** (lowercase)
- Refresh the page to reload if something goes wrong
