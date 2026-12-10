import asyncio
from collections import Counter
import html
import json
import os
import re
import time
import uuid
from urllib.parse import parse_qs, quote, unquote, urlparse

import aiohttp
import folder_paths
from server import PromptServer

try:
    import yaml
except Exception:
    yaml = None

EXT_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(EXT_DIR, "data")
CONFIG_PATH = os.path.join(DATA_DIR, "config.json")
HISTORY_PATH = os.path.join(DATA_DIR, "history.json")

STANDARD_FOLDERS = [
    "checkpoints",
    "diffusion_models",
    "loras",
    "vae",
    "text_encoders",
    "clip",
    "clip_vision",
    "controlnet",
    "upscale_models",
    "embeddings",
    "unet",
    "style_models",
    "latent_upscale_models",
    "audio_encoders",
    "ipadapter",
    "hypernetworks",
    "photomaker",
    "diffusers",
]

FOLDER_ALIASES = {
    "unet": "diffusion_models",
    "diffusion_models": "unet",
    "clip": "text_encoders",
    "text_encoders": "clip",
}

IGNORED_FOLDER_KEYS = {"custom_nodes", "configs"}

CIVITAI_TYPE_MAP = {
    "checkpoint": "checkpoints",
    "lora": "loras",
    "locon": "loras",
    "dora": "loras",
    "vae": "vae",
    "controlnet": "controlnet",
    "upscaler": "upscale_models",
    "textualinversion": "embeddings",
    "hypernetwork": "hypernetworks",
    "unet": "diffusion_models",
    "diffusionmodel": "diffusion_models",
    "motionmodule": "motion_models",
    "poses": "poses",
    "wildcards": "wildcards",
}

WEIGHT_EXTENSIONS = (
    ".safetensors",
    ".gguf",
    ".pth",
    ".pt",
    ".ckpt",
    ".bin",
    ".onnx",
    ".sft",
)

GITHUB_EXTRA_EXTENSIONS = WEIGHT_EXTENSIONS + (".zip", ".tar.gz", ".7z", ".yaml", ".yml")

USER_AGENT = "ComfyModelHub/1.2 (soursilver-comfy-model-hub)"


def _ensure_data_dir():
    os.makedirs(DATA_DIR, exist_ok=True)


def load_config() -> dict:
    _ensure_data_dir()
    defaults = {
        "civitai_api_key": "",
        "hf_token": "",
        "github_token": "",
        "civitai_domain": "civitai.red",
        "models_root_mode": "auto",
    }
    if os.path.exists(CONFIG_PATH):
        try:
            with open(CONFIG_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
            defaults.update({k: v for k, v in data.items() if k in defaults})
        except Exception:
            pass
    return defaults


def save_config(new_cfg: dict) -> dict:
    _ensure_data_dir()
    cfg = load_config()
    for key in ("civitai_api_key", "hf_token", "github_token"):
        if key in new_cfg:
            cfg[key] = str(new_cfg[key] or "").strip()
    if new_cfg.get("civitai_domain") in ("civitai.com", "civitai.red"):
        cfg["civitai_domain"] = new_cfg["civitai_domain"]
    if "models_root_mode" in new_cfg:
        mode = str(new_cfg["models_root_mode"] or "auto").strip()
        if mode == "auto" or mode == "comfy_default" or mode.startswith("section:"):
            cfg["models_root_mode"] = mode
    with open(CONFIG_PATH, "w", encoding="utf-8") as f:
        json.dump(cfg, f, indent=2)
    try:
        os.chmod(CONFIG_PATH, 0o600)
    except Exception:
        pass
    return cfg


def load_history() -> list:
    _ensure_data_dir()
    if os.path.exists(HISTORY_PATH):
        try:
            with open(HISTORY_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, list):
                return data
        except Exception:
            pass
    return []


def save_history(items: list):
    _ensure_data_dir()
    with open(HISTORY_PATH, "w", encoding="utf-8") as f:
        json.dump(items[:250], f, indent=2)


def _norm_abs(path: str) -> str:
    return os.path.normpath(os.path.abspath(os.path.expanduser(path)))


def _path_key(path: str) -> str:
    return os.path.normcase(os.path.realpath(path))


def _is_same_or_subpath(child: str, parent: str) -> bool:
    try:
        c = _path_key(child)
        p = _path_key(parent)
        return os.path.commonpath([c, p]) == p
    except ValueError:
        return False


def _find_extra_model_yaml_files() -> list[str]:
    candidates = []

    # 1. CLI --extra-model-paths-config paths (if provided at ComfyUI launch)
    try:
        from comfy.cli_args import args as comfy_args

        cli_cfgs = getattr(comfy_args, "extra_model_paths_config", None) or []
        for item in cli_cfgs:
            if isinstance(item, (list, tuple)):
                for sub in item:
                    if sub:
                        candidates.append(str(sub))
            elif item:
                candidates.append(str(item))
    except Exception:
        pass

    # 2. Standard ComfyUI base_path and install directory
    search_dirs = []
    base_dir = getattr(folder_paths, "base_path", "")
    if base_dir:
        search_dirs.append(base_dir)
    install_dir = os.path.dirname(os.path.dirname(EXT_DIR))
    if install_dir:
        search_dirs.append(install_dir)

    for d in search_dirs:
        for fname in ("extra_model_paths.yaml", "extra_models_path.yaml"):
            candidates.append(os.path.join(d, fname))

    found = []
    seen = set()
    for path in candidates:
        if not path:
            continue
        abs_p = _norm_abs(path)
        if not os.path.isfile(abs_p):
            continue
        key = _path_key(abs_p)
        if key not in seen:
            seen.add(key)
            found.append(abs_p)
    return found


def _parse_extra_model_paths() -> dict:
    yaml_files = _find_extra_model_yaml_files()
    sections = []

    if yaml is None:
        return {"yaml_files": yaml_files, "sections": sections}

    for yaml_path in yaml_files:
        try:
            with open(yaml_path, "r", encoding="utf-8") as f:
                data = yaml.safe_load(f)
        except Exception:
            continue
        if not isinstance(data, dict):
            continue

        yaml_dir = os.path.dirname(os.path.realpath(yaml_path))
        for sec_name, raw_conf in data.items():
            if not isinstance(raw_conf, dict):
                continue
            conf = dict(raw_conf)
            raw_base = conf.pop("base_path", None)
            is_default = bool(conf.pop("is_default", False))

            base_path = ""
            if raw_base:
                bp = os.path.expanduser(str(raw_base).strip())
                if bp:
                    if not os.path.isabs(bp):
                        bp = os.path.join(yaml_dir, bp)
                    base_path = _norm_abs(bp)

            sec_folders: dict[str, list[str]] = {}
            parent_votes: Counter = Counter()

            for folder_key, raw_val in conf.items():
                if raw_val is None:
                    continue
                fkey = str(folder_key).strip()
                if not fkey or fkey in IGNORED_FOLDER_KEYS:
                    continue

                if isinstance(raw_val, (list, tuple)):
                    entries = [str(v).strip() for v in raw_val if v is not None and str(v).strip()]
                else:
                    entries = [line.strip() for line in str(raw_val).splitlines() if line.strip()]

                resolved_list = []
                seen_local = set()
                for entry in entries:
                    expanded = os.path.expanduser(entry)
                    if os.path.isabs(expanded):
                        full_p = _norm_abs(expanded)
                    elif base_path:
                        full_p = _norm_abs(os.path.join(base_path, expanded))
                    else:
                        full_p = _norm_abs(os.path.join(yaml_dir, expanded))

                    pk = _path_key(full_p)
                    if pk not in seen_local:
                        seen_local.add(pk)
                        resolved_list.append(full_p)
                        if os.path.basename(full_p).lower() == fkey.lower():
                            parent_votes[os.path.dirname(full_p)] += 1

                if resolved_list:
                    sec_folders[fkey] = resolved_list

            # Infer a models root for unmapped/custom folders in this YAML section
            models_root = ""
            if parent_votes:
                models_root = parent_votes.most_common(1)[0][0]
            elif base_path:
                models_sub = os.path.join(base_path, "models")
                models_root = models_sub if os.path.isdir(models_sub) else base_path
            elif sec_folders:
                all_paths = [p for plist in sec_folders.values() for p in plist]
                try:
                    common = os.path.commonpath(all_paths)
                    if common and common != os.path.dirname(common):
                        models_root = common
                except ValueError:
                    pass

            if sec_folders or models_root:
                sections.append(
                    {
                        "name": str(sec_name),
                        "yaml_file": yaml_path,
                        "is_default": is_default,
                        "base_path": base_path,
                        "models_root": models_root,
                        "folders": sec_folders,
                    }
                )

    # Prioritize sections explicitly marked is_default: true while keeping YAML order
    sections.sort(key=lambda s: (0 if s["is_default"] else 1))
    return {"yaml_files": yaml_files, "sections": sections}


def _get_comfy_registered_paths(folder_name: str) -> list[str]:
    paths = []
    seen = set()
    candidates = [folder_name]
    alias = FOLDER_ALIASES.get(folder_name)
    if alias:
        candidates.append(alias)
    for key in candidates:
        if key in getattr(folder_paths, "folder_names_and_paths", {}):
            try:
                for p in folder_paths.get_folder_paths(key):
                    abs_p = _norm_abs(p)
                    pk = _path_key(abs_p)
                    if pk not in seen:
                        seen.add(pk)
                        paths.append(abs_p)
            except Exception:
                pass
    return paths


def _dedupe_paths(paths: list[str]) -> list[str]:
    out = []
    seen = set()
    for p in paths:
        if not p:
            continue
        abs_p = _norm_abs(p)
        pk = _path_key(abs_p)
        if pk not in seen:
            seen.add(pk)
            out.append(abs_p)
    return out


def get_folder_path_options(
    top_folder: str,
    cfg: dict | None = None,
    extra_info: dict | None = None,
) -> list[str]:
    cfg = cfg or load_config()
    extra_info = extra_info or _parse_extra_model_paths()
    mode = (cfg.get("models_root_mode") or "auto").strip()
    default_models_dir = _norm_abs(folder_paths.models_dir)
    default_folder_dir = _norm_abs(os.path.join(default_models_dir, top_folder))
    alias = FOLDER_ALIASES.get(top_folder)

    def _section_paths_for_folder(sec: dict) -> list[str]:
        direct = sec["folders"].get(top_folder)
        if direct:
            return list(direct)
        if alias and sec["folders"].get(alias):
            return list(sec["folders"][alias])
        if sec.get("models_root"):
            return [_norm_abs(os.path.join(sec["models_root"], top_folder))]
        return []

    explicit_yaml_paths = []
    inferred_yaml_paths = []
    preferred_section_paths = []
    preferred_sec_name = mode[len("section:"):] if mode.startswith("section:") else ""

    for sec in extra_info["sections"]:
        sec_explicit = list(sec["folders"].get(top_folder) or [])
        if not sec_explicit and alias:
            sec_explicit = list(sec["folders"].get(alias) or [])
        sec_inferred = (
            [_norm_abs(os.path.join(sec["models_root"], top_folder))]
            if (not sec_explicit and sec.get("models_root"))
            else []
        )

        if preferred_sec_name and sec["name"] == preferred_sec_name:
            preferred_section_paths.extend(_section_paths_for_folder(sec))
        explicit_yaml_paths.extend(sec_explicit)
        inferred_yaml_paths.extend(sec_inferred)

    registered = _get_comfy_registered_paths(top_folder)
    extra_registered = [p for p in registered if not _is_same_or_subpath(p, default_models_dir)]
    default_registered = [p for p in registered if _is_same_or_subpath(p, default_models_dir)]
    default_bucket = [default_folder_dir] + default_registered

    if mode == "comfy_default":
        ordered = default_bucket + explicit_yaml_paths + extra_registered + inferred_yaml_paths
    elif preferred_section_paths:
        ordered = (
            preferred_section_paths
            + explicit_yaml_paths
            + extra_registered
            + inferred_yaml_paths
            + default_bucket
        )
    else:
        ordered = explicit_yaml_paths + extra_registered + inferred_yaml_paths + default_bucket

    return _dedupe_paths(ordered)


def get_model_storage_info() -> dict:
    cfg = load_config()
    extra_info = _parse_extra_model_paths()
    default_models_dir = _norm_abs(folder_paths.models_dir)
    mode = (cfg.get("models_root_mode") or "auto").strip()

    discovered = set(STANDARD_FOLDERS)

    # 1. Existing subdirectories in ComfyUI's default models directory
    if os.path.isdir(default_models_dir):
        for entry in os.listdir(default_models_dir):
            full = os.path.join(default_models_dir, entry)
            if os.path.isdir(full) and not entry.startswith(".") and entry not in IGNORED_FOLDER_KEYS:
                discovered.add(entry)

    # 2. Keys registered in ComfyUI folder_paths
    for key in getattr(folder_paths, "folder_names_and_paths", {}).keys():
        if key and not key.startswith(".") and key not in IGNORED_FOLDER_KEYS:
            discovered.add(key)

    # 3. Keys & subdirectories from extra_model_paths.yaml
    for sec in extra_info["sections"]:
        for key in sec["folders"].keys():
            if key and not key.startswith(".") and key not in IGNORED_FOLDER_KEYS:
                discovered.add(key)
        mroot = sec.get("models_root")
        if mroot and os.path.isdir(mroot):
            try:
                for entry in os.listdir(mroot):
                    full = os.path.join(mroot, entry)
                    if os.path.isdir(full) and not entry.startswith(".") and entry not in IGNORED_FOLDER_KEYS:
                        discovered.add(entry)
            except Exception:
                pass

    folders = sorted(discovered, key=lambda x: (x not in STANDARD_FOLDERS, x.lower()))

    folder_path_map = {}
    for f in folders:
        opts = get_folder_path_options(f, cfg=cfg, extra_info=extra_info)
        folder_path_map[f] = {
            "default": opts[0] if opts else _norm_abs(os.path.join(default_models_dir, f)),
            "all": opts,
        }

    roots = []
    for sec in extra_info["sections"]:
        roots.append(
            {
                "id": f"section:{sec['name']}",
                "name": sec["name"],
                "models_root": sec["models_root"] or sec["base_path"],
                "base_path": sec["base_path"],
                "is_default": sec["is_default"],
                "yaml_file": sec["yaml_file"],
            }
        )

    active_root_dir = default_models_dir
    if mode != "comfy_default":
        if mode.startswith("section:"):
            target_sec = mode[len("section:"):]
            for sec in extra_info["sections"]:
                if sec["name"] == target_sec and (sec["models_root"] or sec["base_path"]):
                    active_root_dir = sec["models_root"] or sec["base_path"]
                    break
        elif extra_info["sections"]:
            first = extra_info["sections"][0]
            if first["models_root"] or first["base_path"]:
                active_root_dir = first["models_root"] or first["base_path"]

    return {
        "folders": folders,
        "folder_paths": folder_path_map,
        "roots": roots,
        "extra_yaml_files": extra_info["yaml_files"],
        "default_models_dir": default_models_dir,
        "active_root_dir": active_root_dir,
        "models_root_mode": mode,
    }


def get_model_folders() -> list:
    return get_model_storage_info()["folders"]


def resolve_target_dir(folder: str, custom_folder: str = "", target_dir: str = "") -> tuple[str, str]:
    chosen = (custom_folder or "").strip() if folder == "__custom__" or (custom_folder or "").strip() else (folder or "").strip()
    if not chosen:
        chosen = "checkpoints"

    chosen = chosen.replace("\\", "/").strip("/")
    parts = [p for p in chosen.split("/") if p not in ("", ".")]
    if not parts or any(p == ".." or ":" in p for p in parts):
        raise ValueError("Invalid folder path.")

    rel_folder = "/".join(parts)
    top_folder = parts[0]
    sub_parts = parts[1:]

    cfg = load_config()
    extra_info = _parse_extra_model_paths()
    candidates = get_folder_path_options(top_folder, cfg=cfg, extra_info=extra_info)
    if not candidates:
        candidates = [_norm_abs(os.path.join(folder_paths.models_dir, top_folder))]

    if (target_dir or "").strip():
        req_dir = _norm_abs(target_dir.strip())
        allowed_roots = [_norm_abs(folder_paths.models_dir)]
        for sec in extra_info["sections"]:
            if sec.get("models_root"):
                allowed_roots.append(sec["models_root"])
            if sec.get("base_path"):
                allowed_roots.append(sec["base_path"])
            for plist in sec["folders"].values():
                allowed_roots.extend(plist)

        is_allowed = any(_path_key(req_dir) == _path_key(c) for c in candidates) or any(
            _is_same_or_subpath(req_dir, r) for r in allowed_roots
        )
        if not is_allowed:
            raise ValueError("Target directory must stay inside a configured ComfyUI models path.")
        base_dir = req_dir
    else:
        base_dir = candidates[0]

    abs_target = _norm_abs(os.path.join(base_dir, *sub_parts)) if sub_parts else base_dir
    if not _is_same_or_subpath(abs_target, base_dir):
        raise ValueError("Folder must stay inside a configured ComfyUI models directory.")

    os.makedirs(abs_target, exist_ok=True)
    return abs_target, rel_folder


def strip_html(raw: str, max_len: int = 450) -> str:
    if not raw:
        return ""
    text = re.sub(r"<(br|p|div|li)[^>]*>", "\n", raw, flags=re.IGNORECASE)
    text = re.sub(r"<[^>]+>", "", text)
    text = html.unescape(text)
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    if len(text) > max_len:
        return text[:max_len].rstrip() + "..."
    return text


def sanitize_filename(name: str) -> str:
    name = os.path.basename(unquote(name or "").strip())
    name = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", name)
    name = name.strip(" .")
    return name or f"model_{int(time.time())}.safetensors"


def guess_folder_from_text(text: str, model_type: str = "") -> str:
    if model_type:
        mapped = CIVITAI_TYPE_MAP.get(model_type.lower().replace(" ", ""))
        if mapped:
            return mapped

    low = (text or "").lower()
    if "seedvr2" in low:
        return "SEEDVR2"
    if "flashvsr" in low:
        return "FlashVSR"
    if "lora" in low or "locon" in low or "dora" in low:
        return "loras"
    if "controlnet" in low:
        return "controlnet"
    if "upscal" in low or "esrgan" in low or "4x" in low or "span" in low or "nomos" in low:
        return "upscale_models"
    if "vae" in low and "diffusion" not in low:
        return "vae"
    if any(k in low for k in ("text_encoder", "t5xxl", "umt5", "clip_l", "clip_g", "qwen_2.5_vl")):
        return "text_encoders"
    if "clip_vision" in low or "sigclip" in low:
        return "clip_vision"
    if any(k in low for k in ("diffusion_model", "unet", "wan2", "flux", "qwen-image", "ltx")):
        return "diffusion_models"
    if "embed" in low or "ti_" in low:
        return "embeddings"
    return "checkpoints"


def _is_civitai_host(host: str) -> bool:
    host = (host or "").lower()
    return host == "civitai.com" or host.endswith(".civitai.com") or host == "civitai.red" or host.endswith(".civitai.red")


def _is_hf_host(host: str) -> bool:
    host = (host or "").lower()
    return host == "huggingface.co" or host.endswith(".huggingface.co") or host == "hf.co"


def _is_github_api_or_web_host(host: str) -> bool:
    host = (host or "").lower()
    return host in ("github.com", "www.github.com", "api.github.com", "raw.githubusercontent.com")


def _auth_headers_for_url(url: str, cfg: dict) -> dict:
    headers = {"User-Agent": USER_AGENT}
    host = (urlparse(url).hostname or "").lower()
    if _is_civitai_host(host) and cfg.get("civitai_api_key"):
        headers["Authorization"] = f"Bearer {cfg['civitai_api_key']}"
    elif _is_hf_host(host) and cfg.get("hf_token"):
        headers["Authorization"] = f"Bearer {cfg['hf_token']}"
    elif _is_github_api_or_web_host(host):
        if host == "api.github.com":
            headers["Accept"] = "application/vnd.github+json"
        if cfg.get("github_token"):
            headers["Authorization"] = f"Bearer {cfg['github_token']}"
    return headers


def _extract_filename_from_cd(cd_header: str) -> str:
    if not cd_header:
        return ""
    m_star = re.search(r"filename\*\s*=\s*(?:UTF-8''|utf-8'')?([^;\r\n]+)", cd_header)
    if m_star:
        return sanitize_filename(m_star.group(1).strip(' "\''))
    m_plain = re.search(r'filename\s*=\s*"([^"]+)"', cd_header)
    if m_plain:
        return sanitize_filename(m_plain.group(1))
    m_bare = re.search(r"filename\s*=\s*([^;\r\n]+)", cd_header)
    if m_bare:
        return sanitize_filename(m_bare.group(1).strip(' "\''))
    return ""


async def search_civitai(query: str, domain: str, limit: int = 12) -> list:
    cfg = load_config()
    base = "https://civitai.red" if domain == "civitai.red" else "https://civitai.com"
    url = f"{base}/api/v1/models"
    headers = _auth_headers_for_url(url, cfg)

    attempts = (
        [
            {"query": query, "limit": str(limit), "nsfw": "true"},
            {"query": query, "limit": str(limit)},
        ]
        if domain == "civitai.red"
        else [
            {"query": query, "limit": str(limit), "nsfw": "false"},
            {"query": query, "limit": str(limit)},
        ]
    )

    data = None
    last_err = ""
    timeout = aiohttp.ClientTimeout(total=20)
    async with aiohttp.ClientSession(timeout=timeout) as session:
        for params in attempts:
            async with session.get(url, params=params, headers=headers) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    break
                body_txt = (await resp.text())[:220].strip()
                last_err = f"HTTP {resp.status}" + (f" ({body_txt})" if body_txt else "")
                if resp.status != 400:
                    break

        if data is None and "Authorization" in headers and any(c in last_err for c in ("HTTP 400", "HTTP 401")):
            pub_headers = {"User-Agent": USER_AGENT}
            async with session.get(url, params=attempts[-1], headers=pub_headers) as resp:
                if resp.status == 200:
                    data = await resp.json()
                else:
                    body_txt = (await resp.text())[:220].strip()
                    last_err = f"HTTP {resp.status}" + (f" ({body_txt})" if body_txt else "")

    if data is None:
        raise RuntimeError(f"{domain} search returned {last_err}")

    results = []
    for item in data.get("items", []):
        versions = item.get("modelVersions") or []
        first_ver = versions[0] if versions else {}
        images = first_ver.get("images") or []
        thumb = ""
        for img in images:
            if img.get("url") and img.get("type", "image") == "image":
                thumb = img["url"]
                break
        model_id = item.get("id")
        results.append(
            {
                "source": domain,
                "id": str(model_id),
                "title": item.get("name") or f"Model #{model_id}",
                "author": (item.get("creator") or {}).get("username") or "Unknown",
                "type": item.get("type") or "Model",
                "base_model": first_ver.get("baseModel") or "",
                "downloads": (item.get("stats") or {}).get("downloadCount") or 0,
                "nsfw": bool(item.get("nsfw")),
                "thumbnail": thumb,
                "page_url": f"{base}/models/{model_id}",
            }
        )
    return results


async def search_huggingface(query: str, limit: int = 12) -> list:
    cfg = load_config()
    url = "https://huggingface.co/api/models"
    params = {
        "search": query,
        "sort": "downloads",
        "direction": "-1",
        "limit": str(limit),
    }
    headers = _auth_headers_for_url(url, cfg)
    timeout = aiohttp.ClientTimeout(total=20)
    async with aiohttp.ClientSession(timeout=timeout) as session:
        async with session.get(url, params=params, headers=headers) as resp:
            if resp.status != 200:
                raise RuntimeError(f"Hugging Face search returned HTTP {resp.status}")
            items = await resp.json()

    results = []
    for item in items:
        repo_id = item.get("id") or item.get("modelId") or ""
        if not repo_id:
            continue
        author = repo_id.split("/")[0] if "/" in repo_id else "Hugging Face"
        results.append(
            {
                "source": "huggingface",
                "id": repo_id,
                "title": repo_id,
                "author": author,
                "type": item.get("pipeline_tag") or "HF Repo",
                "base_model": item.get("library_name") or "",
                "downloads": item.get("downloads") or 0,
                "nsfw": False,
                "thumbnail": "",
                "page_url": f"https://huggingface.co/{repo_id}",
            }
        )
    return results


async def search_github(query: str, limit: int = 12) -> list:
    cfg = load_config()
    url = "https://api.github.com/search/repositories"
    params = {
        "q": query,
        "sort": "stars",
        "order": "desc",
        "per_page": str(limit),
    }
    headers = _auth_headers_for_url(url, cfg)
    timeout = aiohttp.ClientTimeout(total=20)
    async with aiohttp.ClientSession(timeout=timeout) as session:
        async with session.get(url, params=params, headers=headers) as resp:
            if resp.status == 403:
                raise RuntimeError("GitHub API rate limit hit (add a GitHub token in Settings for 5,000 req/hr).")
            if resp.status != 200:
                raise RuntimeError(f"GitHub search returned HTTP {resp.status}")
            data = await resp.json()

    results = []
    for item in data.get("items") or []:
        full_name = item.get("full_name") or ""
        if not full_name:
            continue
        owner = item.get("owner") or {}
        stars = int(item.get("stargazers_count") or 0)
        results.append(
            {
                "source": "github",
                "id": full_name,
                "title": full_name,
                "author": owner.get("login") or full_name.split("/")[0],
                "type": item.get("language") or "GitHub Repo",
                "base_model": f"★ {stars}",
                "downloads": stars,
                "nsfw": False,
                "thumbnail": owner.get("avatar_url") or "",
                "page_url": item.get("html_url") or f"https://github.com/{full_name}",
            }
        )
    return results


async def inspect_civitai_model(model_id: str, domain: str = "civitai.red", version_id: str = "") -> dict:
    cfg = load_config()
    base = "https://civitai.red" if domain == "civitai.red" else "https://civitai.com"
    url = f"{base}/api/v1/models/{model_id}"
    headers = _auth_headers_for_url(url, cfg)
    timeout = aiohttp.ClientTimeout(total=25)

    async with aiohttp.ClientSession(timeout=timeout) as session:
        async with session.get(url, headers=headers) as resp:
            if resp.status != 200:
                raise RuntimeError(f"Could not fetch {domain} model {model_id} (HTTP {resp.status})")
            data = await resp.json()

    model_type = data.get("type") or "Checkpoint"
    title = data.get("name") or f"Civitai Model {model_id}"
    author = (data.get("creator") or {}).get("username") or "Unknown"
    description = strip_html(data.get("description") or "")
    tags = data.get("tags") or []

    files = []
    versions = data.get("modelVersions") or []
    if version_id:
        versions = sorted(versions, key=lambda v: str(v.get("id")) != str(version_id))

    thumb = ""
    base_model = ""
    for ver in versions:
        v_id = str(ver.get("id") or "")
        v_name = ver.get("name") or f"v{v_id}"
        v_base = ver.get("baseModel") or ""
        if not base_model and v_base:
            base_model = v_base
        if not thumb:
            for img in ver.get("images") or []:
                if img.get("url") and img.get("type", "image") == "image":
                    thumb = img["url"]
                    break

        for f_info in ver.get("files") or []:
            dl_url = f_info.get("downloadUrl") or f"{base}/api/download/models/{v_id}"
            if domain == "civitai.red" and "://civitai.com/" in dl_url:
                dl_url = dl_url.replace("://civitai.com/", "://civitai.red/", 1)
            size_kb = f_info.get("sizeKB") or 0
            files.append(
                {
                    "filename": sanitize_filename(f_info.get("name") or f"{title}_{v_id}.safetensors"),
                    "version_name": v_name,
                    "base_model": v_base,
                    "size_bytes": int(size_kb * 1024),
                    "download_url": dl_url,
                    "primary": bool(f_info.get("primary")),
                    "selected": bool(version_id and v_id == str(version_id) and f_info.get("primary")),
                }
            )

    if files and not any(f["selected"] for f in files):
        files[0]["selected"] = True

    suggested = guess_folder_from_text(f"{title} {' '.join(tags)}", model_type=model_type)
    return {
        "source": domain,
        "id": str(model_id),
        "title": title,
        "author": author,
        "type": model_type,
        "base_model": base_model,
        "downloads": (data.get("stats") or {}).get("downloadCount") or 0,
        "tags": tags[:10],
        "description": description,
        "thumbnail": thumb,
        "page_url": f"{base}/models/{model_id}" + (f"?modelVersionId={version_id}" if version_id else ""),
        "suggested_folder": suggested,
        "files": files,
    }


async def inspect_civitai_version(version_id: str, domain: str = "civitai.red") -> dict:
    cfg = load_config()
    base = "https://civitai.red" if domain == "civitai.red" else "https://civitai.com"
    url = f"{base}/api/v1/model-versions/{version_id}"
    headers = _auth_headers_for_url(url, cfg)
    timeout = aiohttp.ClientTimeout(total=20)
    async with aiohttp.ClientSession(timeout=timeout) as session:
        async with session.get(url, headers=headers) as resp:
            if resp.status != 200:
                raise RuntimeError(f"Could not fetch {domain} version {version_id} (HTTP {resp.status})")
            vdata = await resp.json()
    model_id = vdata.get("modelId")
    if model_id:
        return await inspect_civitai_model(str(model_id), domain=domain, version_id=str(version_id))
    raise RuntimeError("Version response did not contain a modelId.")


async def inspect_huggingface(repo_id: str, branch: str = "main", preselect_file: str = "") -> dict:
    cfg = load_config()
    info_url = f"https://huggingface.co/api/models/{repo_id}"
    tree_url = f"https://huggingface.co/api/models/{repo_id}/tree/{quote(branch, safe='')}?recursive=true"
    headers = _auth_headers_for_url(info_url, cfg)
    timeout = aiohttp.ClientTimeout(total=25)

    async with aiohttp.ClientSession(timeout=timeout) as session:
        async with session.get(info_url, headers=headers) as resp:
            if resp.status != 200:
                raise RuntimeError(f"Could not fetch Hugging Face repo '{repo_id}' (HTTP {resp.status})")
            info = await resp.json()

        tree_items = []
        try:
            async with session.get(tree_url, headers=headers) as tresp:
                if tresp.status == 200:
                    tree_items = await tresp.json()
        except Exception:
            tree_items = []

    raw_files = []
    if isinstance(tree_items, list) and tree_items:
        for entry in tree_items:
            if entry.get("type") != "file":
                continue
            rpath = entry.get("path") or ""
            if not rpath:
                continue
            size_bytes = entry.get("size") or (entry.get("lfs") or {}).get("size") or 0
            raw_files.append((rpath, int(size_bytes)))
    else:
        for sib in info.get("siblings") or []:
            rpath = sib.get("rfilename") or ""
            if rpath:
                raw_files.append((rpath, int(sib.get("size") or 0)))

    def _sort_key(pair):
        rpath, sz = pair
        is_pre = 0 if (preselect_file and rpath == preselect_file) else 1
        is_weight = 0 if rpath.lower().endswith(WEIGHT_EXTENSIONS) else 1
        return (is_pre, is_weight, -sz, rpath.lower())

    raw_files.sort(key=_sort_key)

    files = []
    for rpath, sz in raw_files:
        encoded_path = quote(rpath, safe="/")
        dl_url = f"https://huggingface.co/{repo_id}/resolve/{quote(branch, safe='')}/{encoded_path}"
        files.append(
            {
                "filename": sanitize_filename(rpath),
                "repo_path": rpath,
                "version_name": branch,
                "base_model": info.get("library_name") or "",
                "size_bytes": sz,
                "download_url": dl_url,
                "primary": rpath.lower().endswith(WEIGHT_EXTENSIONS),
                "selected": bool(preselect_file and rpath == preselect_file),
            }
        )

    if files and not any(f["selected"] for f in files):
        files[0]["selected"] = True

    tags = info.get("tags") or []
    card = info.get("cardData") or {}
    desc_parts = []
    if info.get("pipeline_tag"):
        desc_parts.append(f"Pipeline: {info['pipeline_tag']}")
    if card.get("base_model"):
        bm = card["base_model"]
        desc_parts.append(f"Base model: {', '.join(bm) if isinstance(bm, list) else bm}")
    if card.get("license"):
        desc_parts.append(f"License: {card['license']}")
    if info.get("gated"):
        desc_parts.append("Gated repo (requires HF token in Settings)")

    hint_str = f"{repo_id} {preselect_file} {' '.join(tags)}"
    suggested = guess_folder_from_text(hint_str)

    return {
        "source": "huggingface",
        "id": repo_id,
        "title": repo_id,
        "author": info.get("author") or (repo_id.split("/")[0] if "/" in repo_id else "Hugging Face"),
        "type": info.get("pipeline_tag") or "HF Repository",
        "base_model": str(card.get("base_model") or info.get("library_name") or ""),
        "downloads": info.get("downloads") or 0,
        "tags": tags[:10],
        "description": " | ".join(desc_parts) or "Hugging Face model repository.",
        "thumbnail": "",
        "page_url": f"https://huggingface.co/{repo_id}",
        "suggested_folder": suggested,
        "files": files,
    }


async def inspect_github_repo(
    repo_id: str,
    branch: str = "",
    preselect_file: str = "",
    release_tag: str = "",
    direct_asset_url: str = "",
) -> dict:
    cfg = load_config()
    info_url = f"https://api.github.com/repos/{repo_id}"
    releases_url = f"https://api.github.com/repos/{repo_id}/releases?per_page=15"
    headers = _auth_headers_for_url(info_url, cfg)
    timeout = aiohttp.ClientTimeout(total=25)

    async with aiohttp.ClientSession(timeout=timeout) as session:
        async with session.get(info_url, headers=headers) as resp:
            if resp.status == 403:
                raise RuntimeError("GitHub API rate limit hit (add a GitHub token in Settings).")
            if resp.status != 200:
                raise RuntimeError(f"Could not fetch GitHub repo '{repo_id}' (HTTP {resp.status})")
            info = await resp.json()

        target_branch = branch or info.get("default_branch") or "main"

        releases = []
        try:
            async with session.get(releases_url, headers=headers) as rresp:
                if rresp.status == 200:
                    releases = await rresp.json()
        except Exception:
            releases = []

        tree_entries = []
        tree_url = f"https://api.github.com/repos/{repo_id}/git/trees/{quote(target_branch, safe='')}?recursive=1"
        try:
            async with session.get(tree_url, headers=headers) as tresp:
                if tresp.status == 200:
                    tdata = await tresp.json()
                    tree_entries = tdata.get("tree") or []
        except Exception:
            tree_entries = []

    files = []
    seen_urls = set()

    if direct_asset_url:
        direct_name = sanitize_filename(os.path.basename(urlparse(direct_asset_url).path))
        files.append(
            {
                "filename": direct_name,
                "version_name": f"Release {release_tag}" if release_tag else "Release",
                "base_model": "",
                "size_bytes": 0,
                "download_url": direct_asset_url,
                "primary": True,
                "selected": True,
            }
        )
        seen_urls.add(direct_asset_url)

    if isinstance(releases, list):
        if release_tag and release_tag != "latest":
            releases = sorted(releases, key=lambda r: (r.get("tag_name") or "") != release_tag)
        for rel in releases:
            tag = rel.get("tag_name") or rel.get("name") or "Release"
            for asset in rel.get("assets") or []:
                dl_url = asset.get("browser_download_url") or ""
                if not dl_url:
                    continue
                if dl_url in seen_urls:
                    for existing in files:
                        if existing["download_url"] == dl_url and not existing["size_bytes"]:
                            existing["size_bytes"] = int(asset.get("size") or 0)
                    continue
                seen_urls.add(dl_url)
                fname = sanitize_filename(asset.get("name") or os.path.basename(urlparse(dl_url).path))
                is_tag_match = bool(release_tag and (release_tag == "latest" or tag == release_tag))
                files.append(
                    {
                        "filename": fname,
                        "version_name": f"Release {tag}",
                        "base_model": "",
                        "size_bytes": int(asset.get("size") or 0),
                        "download_url": dl_url,
                        "primary": fname.lower().endswith(WEIGHT_EXTENSIONS),
                        "selected": is_tag_match and not direct_asset_url and not preselect_file,
                    }
                )

    repo_candidates = []
    for entry in tree_entries:
        if entry.get("type") != "blob":
            continue
        rpath = entry.get("path") or ""
        if not rpath:
            continue
        is_exact = bool(preselect_file and rpath == preselect_file)
        if is_exact or rpath.lower().endswith(GITHUB_EXTRA_EXTENSIONS):
            repo_candidates.append((rpath, int(entry.get("size") or 0), is_exact))

    if preselect_file and not any(c[0] == preselect_file for c in repo_candidates):
        repo_candidates.insert(0, (preselect_file, 0, True))

    repo_candidates.sort(
        key=lambda c: (0 if c[2] else 1, 0 if c[0].lower().endswith(WEIGHT_EXTENSIONS) else 1, -c[1], c[0].lower())
    )

    for rpath, sz, is_exact in repo_candidates[:80]:
        dl_url = f"https://github.com/{repo_id}/raw/{quote(target_branch, safe='')}/{quote(rpath, safe='/')}"
        if dl_url in seen_urls:
            continue
        seen_urls.add(dl_url)
        files.append(
            {
                "filename": sanitize_filename(rpath),
                "repo_path": f"[{target_branch}] {rpath}",
                "version_name": target_branch,
                "base_model": "",
                "size_bytes": sz,
                "download_url": dl_url,
                "primary": rpath.lower().endswith(WEIGHT_EXTENSIONS),
                "selected": is_exact,
            }
        )

    files.sort(
        key=lambda f: (
            0 if f.get("selected") else 1,
            0 if f["filename"].lower().endswith(WEIGHT_EXTENSIONS) else 1,
            0 if str(f.get("version_name", "")).startswith("Release") else 1,
            -(f.get("size_bytes") or 0),
            f["filename"].lower(),
        )
    )

    if files and not any(f["selected"] for f in files):
        files[0]["selected"] = True

    owner = info.get("owner") or {}
    topics = info.get("topics") or []
    desc = info.get("description") or "GitHub repository."
    stars = int(info.get("stargazers_count") or 0)
    hint = f"{repo_id} {preselect_file} {direct_asset_url} {desc} {' '.join(topics)}"
    suggested = guess_folder_from_text(hint)

    return {
        "source": "github",
        "id": repo_id,
        "title": repo_id,
        "author": owner.get("login") or repo_id.split("/")[0],
        "type": info.get("language") or "GitHub Repo",
        "base_model": f"★ {stars}",
        "downloads": stars,
        "tags": topics[:10],
        "description": desc,
        "thumbnail": owner.get("avatar_url") or "",
        "page_url": info.get("html_url") or f"https://github.com/{repo_id}",
        "suggested_folder": suggested,
        "files": files,
    }


async def inspect_url(raw_url: str) -> dict:
    url = (raw_url or "").strip()
    if not url:
        raise ValueError("Please provide a URL.")
    if not re.match(r"^https?://", url, re.IGNORECASE):
        url = "https://" + url

    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    path = parsed.path.strip("/")
    qs = parse_qs(parsed.query)

    if _is_civitai_host(host):
        domain = "civitai.red" if "civitai.red" in host else "civitai.com"
        m_dl = re.match(r"^api/download/models/(\d+)", path)
        if m_dl:
            return await inspect_civitai_version(m_dl.group(1), domain=domain)
        m_model = re.match(r"^models/(\d+)", path)
        if m_model:
            ver_id = (qs.get("modelVersionId") or [""])[0]
            return await inspect_civitai_model(m_model.group(1), domain=domain, version_id=ver_id)
        raise ValueError(f"Unsupported Civitai URL format: {url}")

    if _is_hf_host(host):
        parts = [p for p in path.split("/") if p]
        if len(parts) < 2:
            raise ValueError("Hugging Face URL must include owner/repo.")
        repo_id = f"{parts[0]}/{parts[1]}"
        branch = "main"
        preselect = ""
        if len(parts) >= 4 and parts[2] in ("blob", "resolve", "tree"):
            branch = parts[3]
            if len(parts) > 4 and parts[2] in ("blob", "resolve"):
                preselect = unquote("/".join(parts[4:]))
        return await inspect_huggingface(repo_id, branch=branch, preselect_file=preselect)

    if host == "raw.githubusercontent.com":
        parts = [p for p in path.split("/") if p]
        if len(parts) >= 4:
            repo_id = f"{parts[0]}/{parts[1]}"
            if parts[2] == "refs" and len(parts) >= 6 and parts[3] in ("heads", "tags"):
                branch = parts[4]
                preselect = unquote("/".join(parts[5:]))
            else:
                branch = parts[2]
                preselect = unquote("/".join(parts[3:]))
            return await inspect_github_repo(repo_id, branch=branch, preselect_file=preselect)

    if host in ("github.com", "www.github.com"):
        parts = [p for p in path.split("/") if p]
        if len(parts) < 2:
            raise ValueError("GitHub URL must include owner/repo.")
        repo_id = f"{parts[0]}/{parts[1]}"
        branch = ""
        preselect = ""
        release_tag = ""
        direct_asset = ""
        if len(parts) >= 4 and parts[2] in ("blob", "raw", "tree"):
            branch = parts[3]
            if len(parts) > 4 and parts[2] in ("blob", "raw"):
                preselect = unquote("/".join(parts[4:]))
        elif len(parts) >= 5 and parts[2] == "releases" and parts[3] == "download":
            release_tag = unquote(parts[4])
            direct_asset = url
        elif len(parts) >= 5 and parts[2] == "releases" and parts[3] == "tag":
            release_tag = unquote(parts[4])
        elif len(parts) >= 4 and parts[2] == "releases" and parts[3] == "latest":
            release_tag = "latest"
        return await inspect_github_repo(
            repo_id,
            branch=branch,
            preselect_file=preselect,
            release_tag=release_tag,
            direct_asset_url=direct_asset,
        )

    fname = sanitize_filename(os.path.basename(parsed.path) or "downloaded_model.safetensors")
    return {
        "source": "direct",
        "id": url,
        "title": fname,
        "author": host or "Direct URL",
        "type": "Direct File",
        "base_model": "",
        "downloads": 0,
        "tags": [],
        "description": f"Direct download from {host}",
        "thumbnail": "",
        "page_url": url,
        "suggested_folder": guess_folder_from_text(fname),
        "files": [
            {
                "filename": fname,
                "version_name": "Direct",
                "base_model": "",
                "size_bytes": 0,
                "download_url": url,
                "primary": True,
                "selected": True,
            }
        ],
    }


class DownloadManager:
    def __init__(self):
        self.active: dict[str, dict] = {}
        self.tasks: dict[str, asyncio.Task] = {}

    def _emit(self, info: dict):
        try:
            PromptServer.instance.send_sync("comfy_model_hub.progress", dict(info))
        except Exception:
            pass

    def list_active(self) -> list:
        return list(self.active.values())

    def start_download(
        self,
        url: str,
        folder: str,
        custom_folder: str = "",
        target_dir: str = "",
        filename: str = "",
        custom_filename: str = "",
        source: str = "",
        title: str = "",
        page_url: str = "",
    ) -> dict:
        abs_dir, rel_folder = resolve_target_dir(folder, custom_folder, target_dir=target_dir)
        task_id = uuid.uuid4().hex[:12]

        custom_name = (custom_filename or "").strip()
        if custom_name:
            clean_custom = sanitize_filename(custom_name)
            if "." not in clean_custom and filename and "." in filename:
                orig_ext = os.path.splitext(sanitize_filename(filename))[1]
                if orig_ext:
                    clean_custom += orig_ext
            chosen_filename = clean_custom
            filename_locked = True
        else:
            chosen_filename = sanitize_filename(filename) if filename else ""
            filename_locked = False

        detected_source = source
        if not detected_source:
            if "civitai.red" in url:
                detected_source = "civitai.red"
            elif "civitai.com" in url:
                detected_source = "civitai.com"
            elif "huggingface.co" in url:
                detected_source = "huggingface"
            elif "github.com" in url or "githubusercontent.com" in url:
                detected_source = "github"
            else:
                detected_source = "direct"

        info = {
            "id": task_id,
            "url": url,
            "page_url": page_url or url,
            "source": detected_source,
            "title": title or chosen_filename or "Model Download",
            "filename": chosen_filename,
            "filename_locked": filename_locked,
            "folder": rel_folder,
            "dest_dir": abs_dir,
            "status": "starting",
            "downloaded": 0,
            "total": 0,
            "percent": 0.0,
            "speed_bps": 0,
            "error": "",
            "started_at": int(time.time()),
            "finished_at": 0,
        }
        self.active[task_id] = info
        self._emit(info)
        loop = asyncio.get_event_loop()
        self.tasks[task_id] = loop.create_task(self._run_download(task_id))
        return info

    def cancel_download(self, task_id: str) -> bool:
        task = self.tasks.get(task_id)
        if task and not task.done():
            task.cancel()
            return True
        return False

    async def _open_stream_safe_redirects(self, session: aiohttp.ClientSession, url: str, cfg: dict):
        """Follow redirects manually so Bearer tokens are never forwarded to S3/R2/Azure presigned URLs."""
        current_url = url
        for _ in range(12):
            headers = _auth_headers_for_url(current_url, cfg)
            resp = await session.get(current_url, headers=headers, allow_redirects=False)
            if resp.status in (301, 302, 303, 307, 308):
                loc = resp.headers.get("Location")
                await resp.release()
                if not loc:
                    raise RuntimeError(f"Redirect without Location header (HTTP {resp.status})")
                if loc.startswith("/"):
                    p = urlparse(current_url)
                    loc = f"{p.scheme}://{p.netloc}{loc}"
                current_url = loc
                continue
            return resp, current_url
        raise RuntimeError("Too many redirects while downloading file.")

    def _record_history(self, info: dict):
        items = load_history()
        entry = {
            "id": info["id"],
            "title": info["title"],
            "filename": info["filename"],
            "folder": info["folder"],
            "dest_dir": info["dest_dir"],
            "source": info["source"],
            "url": info["url"],
            "page_url": info["page_url"],
            "status": info["status"],
            "size_bytes": info["total"] or info["downloaded"],
            "error": info["error"],
            "timestamp": info["finished_at"] or int(time.time()),
        }
        items.insert(0, entry)
        save_history(items)

    async def _run_download(self, task_id: str):
        info = self.active[task_id]
        cfg = load_config()
        part_path = ""
        try:
            timeout = aiohttp.ClientTimeout(total=None, sock_connect=30, sock_read=120)
            async with aiohttp.ClientSession(timeout=timeout) as session:
                resp, final_url = await self._open_stream_safe_redirects(session, info["url"], cfg)
                async with resp:
                    if resp.status in (401, 403):
                        raise RuntimeError(f"HTTP {resp.status} Unauthorized. Check your API key/token in Settings.")
                    if resp.status >= 400:
                        raise RuntimeError(f"Download failed with HTTP {resp.status}")

                    if not info.get("filename_locked"):
                        cd_name = _extract_filename_from_cd(resp.headers.get("Content-Disposition", ""))
                        if cd_name:
                            info["filename"] = cd_name
                        elif not info["filename"]:
                            info["filename"] = sanitize_filename(os.path.basename(urlparse(final_url).path))

                    total = int(resp.headers.get("Content-Length") or 0)
                    info["total"] = total
                    info["status"] = "downloading"

                    final_path = os.path.join(info["dest_dir"], info["filename"])
                    part_path = final_path + ".part"

                    downloaded = 0
                    t_start = time.monotonic()
                    t_last = t_start
                    self._emit(info)

                    with open(part_path, "wb") as f:
                        async for chunk in resp.content.iter_chunked(1024 * 1024):
                            if not chunk:
                                continue
                            f.write(chunk)
                            downloaded += len(chunk)
                            now = time.monotonic()
                            if now - t_last >= 0.25:
                                elapsed = max(now - t_start, 0.001)
                                info["downloaded"] = downloaded
                                info["speed_bps"] = int(downloaded / elapsed)
                                info["percent"] = round((downloaded / total) * 100, 1) if total > 0 else 0.0
                                self._emit(info)
                                t_last = now

                    os.replace(part_path, final_path)
                    part_path = ""

                    info["downloaded"] = downloaded
                    info["total"] = total or downloaded
                    info["percent"] = 100.0
                    info["speed_bps"] = 0
                    info["status"] = "completed"
                    info["finished_at"] = int(time.time())
                    self._emit(info)
                    self._record_history(info)

        except asyncio.CancelledError:
            info["status"] = "cancelled"
            info["error"] = "Cancelled by user"
            info["finished_at"] = int(time.time())
            self._emit(info)
            self._record_history(info)
        except Exception as e:
            info["status"] = "failed"
            info["error"] = str(e)
            info["finished_at"] = int(time.time())
            self._emit(info)
            self._record_history(info)
        finally:
            if part_path and os.path.exists(part_path):
                try:
                    os.remove(part_path)
                except Exception:
                    pass
            self.tasks.pop(task_id, None)
            await asyncio.sleep(3)
            self.active.pop(task_id, None)


download_manager = DownloadManager()