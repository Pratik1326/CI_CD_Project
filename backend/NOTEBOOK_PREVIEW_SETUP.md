# Notebook Preview Setup Guide

## Prerequisites

The notebook preview feature requires **nbconvert** to be installed on the server.

## Installation

### Option 1: Using pip (Recommended)
```bash
pip install nbconvert
```

### Option 2: Using pip3
```bash
pip3 install nbconvert
```

### Option 3: Using conda
```bash
conda install -c conda-forge nbconvert
```

## Verification

To verify nbconvert is installed correctly:

```bash
jupyter nbconvert --version
```

You should see output like: `nbconvert 7.x.x`

## How It Works

1. **Student uploads ML notebook project** with type `ml-notebook`
2. **Pipeline detects .ipynb files** automatically (searches up to 3 directories deep)
3. **No Docker deployment** - ML notebooks are marked as "review-only"
4. **Preview generation**:
   - When user clicks "View Notebook Preview"
   - Backend clones the repository to temp directory
   - Finds the first `.ipynb` file
   - Runs: `jupyter nbconvert notebook.ipynb --to html --stdout`
   - Sanitizes HTML (removes `<script>` tags and event handlers)
   - Adds Content Security Policy headers
   - Returns safe HTML to frontend
5. **Frontend display**:
   - Shows HTML in sandboxed iframe (`sandbox="allow-same-origin"`)
   - Read-only: No execution, no editing, no downloading
   - Warning banner about read-only nature

## Security Features

- ✅ HTML sanitization removes all JavaScript
- ✅ CSP headers prevent external script execution
- ✅ Sandboxed iframe prevents malicious code
- ✅ Temporary directories cleaned up after preview
- ✅ No code execution - only renders existing notebook outputs
- ✅ Permission-based access (owner, staff, admin only)

## Supported Scenarios

- ✅ Single notebook in repo root
- ✅ Notebook in subdirectories (searches 3 levels deep)
- ✅ Multiple notebooks (uses first found)
- ✅ Notebooks with images, plots, markdown, code cells
- ✅ Notebooks with existing outputs (from previous runs)

## Limitations

- ❌ Cannot execute notebook code on server (security + resource reasons)
- ❌ Cannot download notebook through preview (must clone repo)
- ❌ Cannot edit notebook (read-only)
- ❌ Interactive widgets may not work (depends on nbconvert version)
- ❌ Very large notebooks (>10MB) may be slow to load

## Error Handling

If nbconvert is not installed, users will see:
> "nbconvert not installed. Please install: pip install nbconvert"

If no notebook is found:
> "No Jupyter notebook (.ipynb) found in repository"

## Best Practices

1. **For Students**: Include at least one `.ipynb` file in your ML project
2. **For Teachers**: Clone repository to run notebooks locally with your own environment
3. **For Admins**: Ensure nbconvert is installed before enabling ML notebook projects
4. **For All**: Preview shows last saved state - re-run notebooks locally before pushing

## Alternative: Manual Installation on Server

If running on a production server without Python environment:

```bash
# Update package list
apt-get update

# Install Python and pip if not already installed
apt-get install -y python3 python3-pip

# Install nbconvert
pip3 install nbconvert

# Verify installation
jupyter nbconvert --version
```

## Troubleshooting

### "Command not found: jupyter"
- Install nbconvert: `pip install nbconvert`
- Or add to PATH: `export PATH=$PATH:$HOME/.local/bin`

### "Permission denied" when generating preview
- Check temp directory permissions
- Backend needs write access to create temp directories

### Preview shows blank page
- Check browser console for CSP errors
- Verify HTML sanitization didn't remove too much content
- Check if iframe sandbox settings are too restrictive

### Slow preview loading
- Large notebooks take time to convert
- Consider adding loading spinner/progress indicator
- Implement preview caching for frequently accessed notebooks

## Future Enhancements (Optional)

- [ ] Cache generated HTML previews
- [ ] Support for notebook diff/compare
- [ ] Thumbnail previews in project list
- [ ] Download as PDF option
- [ ] Support for other formats (markdown, LaTeX, etc.)
