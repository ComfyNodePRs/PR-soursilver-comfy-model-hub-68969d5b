# ComfyModelHub

A lightweight, slide-out model downloader for **ComfyUI**. Search, inspect, and download models directly into your `ComfyUI/models/` folders from **Civitai**, **Civitai.red**, **Hugging Face**, and **GitHub** without leaving the ComfyUI interface.

## Features

* **Multi-Source Search & URL Inspection:** Search across **Civitai.com**, **Civitai.red**, **Hugging Face**, and **GitHub**, or paste any direct model/repo URL to load its files immediately.

* **Top Action Bar Drawer:** Opens as a clean slide-out panel right inside ComfyUI (press `Esc` to close).

* **Version & File Picker:** Choose the exact file or version you want with file sizes clearly displayed.

* **Smart Folder Detection:** Automatically suggests the right destination folder under `ComfyUI/models/`, lets you pick any existing folder, or create a custom subfolder (e.g., `loras/wan22`).

* **Custom Filename Support:** Optionally rename files before downloading, with a one-click reset to the original filename.

* **Live Download Progress:** Real-time progress bar, transfer speed, downloaded/total size, and one-click **Cancel**.

* **Auto-Refresh Model Lists:** Automatically refreshes ComfyUI's node dropdowns as soon as a download finishes (plus a manual **Refresh** button in the header).

* **Download History:** Keep track of past downloads with timestamps, folder locations, and quick links back to the model page.

* **API Key & Token Support:** Configure optional tokens for gated models, NSFW content, private repos, and higher API rate limits.

## Installation

### Option 1: Git Clone (Recommended)

1. Navigate to your ComfyUI `custom_nodes` directory:

   ```
   cd ComfyUI/custom_nodes
   
   ```

2. Clone this repository:

   ```
   git clone https://github.com/YOUR_USERNAME/ComfyModelHub.git
   
   ```

3. Install dependencies (if a `requirements.txt` is present):

   ```
   cd ComfyModelHub
   pip install -r requirements.txt
   
   ```

4. Restart **ComfyUI**.

### Option 2: ComfyUI Manager

*(Coming soon / once listed in the ComfyUI Registry)*

Open **ComfyUI Manager** → **Custom Nodes Manager** → search for **ComfyModelHub** → click **Install** and restart ComfyUI.

## Usage

1. Click the **Model Hub** button in the **ComfyUI Top Action Bar** to open the drawer.

2. **To download from a link:** Paste a Civitai, Civitai.red, Hugging Face, or GitHub URL into the URL field and click **Load**.

3. **To search:** Choose a source filter (`All Sites`, `Civitai.red`, `Civitai.com`, `HuggingFace`, or `GitHub`), enter your query, and click **Search**.

4. Click any result card to inspect its description, available files, and versions.

5. Select your desired **File / Version**, optionally edit the **Save As Filename**, and confirm the **Destination Folder**.

6. Click **Download to ComfyUI**. Once complete, your model will be ready to use in ComfyUI nodes immediately.

## Settings & API Keys

Open the **Settings** tab inside the drawer to configure optional credentials:

| Setting | Purpose | 
| ----- | ----- | 
| **Civitai API Key** | Required for certain Civitai downloads (works for both `civitai.com` and `civitai.red`). | 
| **Hugging Face Token** | Optional — needed for gated/restricted repositories (`hf_...`). | 
| **GitHub Token** | Optional — needed for private repositories and higher API rate limits (`ghp_...` / `github_pat_...`). | 
| **Default Civitai Domain** | Choose between `civitai.red` (SFW + NSFW) and `civitai.com` (SFW only). | 

> **Note:** Credentials are saved locally in `data/config.json` inside the custom node directory. Make sure `data/config.json` is listed in your `.gitignore` so you never accidentally commit your API keys.

## Contributing

Issues, feature requests, and pull requests are welcome! Feel free to open an issue if you run into any bugs or have ideas for improvements.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.