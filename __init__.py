import asyncio
from aiohttp import web
from server import PromptServer

from .downloader import (
    download_manager,
    get_model_storage_info,
    inspect_civitai_model,
    inspect_github_repo,
    inspect_huggingface,
    inspect_url,
    load_config,
    load_history,
    save_config,
    save_history,
    search_civitai,
    search_github,
    search_huggingface,
)

routes = PromptServer.instance.routes


@routes.get("/comfy_model_hub/config")
async def api_get_config(request):
    return web.json_response(load_config())


@routes.post("/comfy_model_hub/config")
async def api_save_config(request):
    body = await request.json()
    cfg = save_config(body or {})
    return web.json_response({"ok": True, "config": cfg})


@routes.get("/comfy_model_hub/folders")
async def api_get_folders(request):
    return web.json_response(get_model_storage_info())


@routes.get("/comfy_model_hub/search")
async def api_search(request):
    query = (request.query.get("query") or "").strip()
    source = (request.query.get("source") or "all").strip().lower()
    limit = min(max(int(request.query.get("limit") or 12), 1), 30)

    if not query:
        return web.json_response({"results": [], "errors": []})

    cfg = load_config()
    tasks = []
    labels = []

    if source in ("all", "civitai_red"):
        tasks.append(search_civitai(query, "civitai.red", limit=limit))
        labels.append("civitai.red")
    elif source == "civitai_com":
        tasks.append(search_civitai(query, "civitai.com", limit=limit))
        labels.append("civitai.com")
    elif source == "civitai":
        dom = cfg.get("civitai_domain", "civitai.red")
        tasks.append(search_civitai(query, dom, limit=limit))
        labels.append(dom)

    if source in ("all", "huggingface"):
        tasks.append(search_huggingface(query, limit=limit))
        labels.append("huggingface")

    if source in ("all", "github"):
        tasks.append(search_github(query, limit=limit))
        labels.append("github")

    gathered = await asyncio.gather(*tasks, return_exceptions=True)
    buckets = []
    errors = []
    for label, outcome in zip(labels, gathered):
        if isinstance(outcome, Exception):
            errors.append(f"{label}: {outcome}")
        elif outcome:
            buckets.append(outcome)

    results = []
    max_len = max((len(b) for b in buckets), default=0)
    for i in range(max_len):
        for b in buckets:
            if i < len(b):
                results.append(b[i])

    return web.json_response({"results": results, "errors": errors})


@routes.post("/comfy_model_hub/inspect")
async def api_inspect(request):
    body = await request.json()
    try:
        if body.get("url"):
            info = await inspect_url(body["url"])
        elif body.get("source") in ("civitai.com", "civitai.red") and body.get("id"):
            info = await inspect_civitai_model(str(body["id"]), domain=body["source"])
        elif body.get("source") == "huggingface" and body.get("id"):
            info = await inspect_huggingface(str(body["id"]))
        elif body.get("source") == "github" and body.get("id"):
            info = await inspect_github_repo(str(body["id"]))
        else:
            return web.json_response({"error": "Provide a URL or source+id."}, status=400)
        return web.json_response(info)
    except Exception as e:
        return web.json_response({"error": str(e)}, status=400)


@routes.post("/comfy_model_hub/download")
async def api_download(request):
    body = await request.json()
    try:
        url = (body.get("url") or "").strip()
        if not url:
            return web.json_response({"error": "Missing download URL."}, status=400)
        info = download_manager.start_download(
            url=url,
            folder=body.get("folder") or "checkpoints",
            custom_folder=body.get("custom_folder") or "",
            target_dir=body.get("target_dir") or "",
            filename=body.get("filename") or "",
            custom_filename=body.get("custom_filename") or "",
            source=body.get("source") or "",
            title=body.get("title") or "",
            page_url=body.get("page_url") or "",
        )
        return web.json_response({"ok": True, "download": info})
    except Exception as e:
        return web.json_response({"error": str(e)}, status=400)


@routes.post("/comfy_model_hub/cancel")
async def api_cancel(request):
    body = await request.json()
    ok = download_manager.cancel_download(body.get("task_id") or "")
    return web.json_response({"ok": ok})


@routes.get("/comfy_model_hub/downloads")
async def api_downloads(request):
    return web.json_response({"downloads": download_manager.list_active()})


@routes.get("/comfy_model_hub/history")
async def api_get_history(request):
    return web.json_response({"history": load_history()})


@routes.delete("/comfy_model_hub/history")
async def api_delete_history(request):
    item_id = request.query.get("id")
    if item_id:
        items = [h for h in load_history() if h.get("id") != item_id]
        save_history(items)
    else:
        save_history([])
    return web.json_response({"ok": True})


NODE_CLASS_MAPPINGS = {}
NODE_DISPLAY_NAME_MAPPINGS = {}
WEB_DIRECTORY = "./web"

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "WEB_DIRECTORY"]
print("[soursilver-comfy-model-hub] ComfyModelHub backend API routes (Civitai / HF / GitHub) loaded.")