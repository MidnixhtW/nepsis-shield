export const APK_REPOSITORY_STORAGE_KEY = "ortho-companion:apk-github-repository";
export const DEFAULT_APK_GITHUB_REPOSITORY = "MidnixhtW/nepsis-shield";

export function normalizeGitHubRepository(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";

  const githubUrlMatch = trimmed.match(/github\.com\/([^/\s]+)\/([^/\s#?]+)/i);
  const candidate = githubUrlMatch ? `${githubUrlMatch[1]}/${githubUrlMatch[2]}` : trimmed;
  const cleaned = candidate.replace(/^@/, "").replace(/\.git$/i, "");

  return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(cleaned) ? cleaned : "";
}

function getStoredGitHubRepository() {
  if (typeof window === "undefined") return "";
  try {
    return normalizeGitHubRepository(
      window.localStorage.getItem(APK_REPOSITORY_STORAGE_KEY) || "",
    );
  } catch {
    return "";
  }
}

function inferGitHubPagesRepository() {
  if (typeof window === "undefined") return "";

  const githubPagesSuffix = ".github.io";
  const hostname = window.location.hostname.toLowerCase();
  if (!hostname.endsWith(githubPagesSuffix)) return "";

  const owner = hostname.slice(0, -githubPagesSuffix.length);
  const repo = window.location.pathname.split("/").filter(Boolean)[0];

  return normalizeGitHubRepository(owner && repo ? `${owner}/${repo}` : "");
}

export function buildLatestDebugApkUrl(repository: string) {
  const normalized = normalizeGitHubRepository(repository);
  return normalized
    ? `https://github.com/${normalized}/releases/download/android-debug-latest/nepsis-shield-beta.apk`
    : "";
}

/** The newest signed release APK, kept at a fixed address by the release workflow. */
export function buildLatestReleaseApkUrl(repository: string) {
  const normalized = normalizeGitHubRepository(repository);
  return normalized
    ? `https://github.com/${normalized}/releases/download/android-release-latest/nepsis-shield-latest.apk`
    : "";
}

export function buildReleaseAabUrl(repository: string, version: string) {
  const normalized = normalizeGitHubRepository(repository);
  const releaseVersion = version.trim();
  return normalized && /^V\d+$/i.test(releaseVersion)
    ? `https://github.com/${normalized}/releases/download/${releaseVersion}/ortho-companion-${releaseVersion}-play-store.aab`
    : "";
}

export function buildReleaseArtifactsUrl(repository: string, version: string) {
  const normalized = normalizeGitHubRepository(repository);
  const releaseVersion = version.trim();
  return normalized && /^V\d+$/i.test(releaseVersion)
    ? `https://github.com/${normalized}/releases/tag/${releaseVersion}`
    : "";
}

export function buildApkArtifactsUrl(repository: string) {
  const normalized = normalizeGitHubRepository(repository);
  return normalized
    ? `https://github.com/${normalized}/releases/tag/android-debug-latest`
    : "";
}

export const APK_GITHUB_REPOSITORY = normalizeGitHubRepository(
  import.meta.env.VITE_GITHUB_REPOSITORY ||
    inferGitHubPagesRepository() ||
    getStoredGitHubRepository() ||
    DEFAULT_APK_GITHUB_REPOSITORY,
);

// "release" once a signed APK has been published (set VITE_APK_CHANNEL=release on the host); "testing" until then.
export const APK_CHANNEL: "release" | "testing" = import.meta.env.VITE_APK_CHANNEL === "release" ? "release" : "testing";
export const APK_CHANNEL_LABEL = APK_CHANNEL === "release" ? "Signed release" : "Public beta";

const latestDebugApkUrl =
  APK_CHANNEL === "release" ? buildLatestReleaseApkUrl(APK_GITHUB_REPOSITORY) : buildLatestDebugApkUrl(APK_GITHUB_REPOSITORY);

export function trustedGitHubHttpsUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";

  try {
    const url = new URL(trimmed);
    const trustedHosts = new Set(["github.com"]);
    return url.protocol === "https:" && trustedHosts.has(url.hostname.toLowerCase())
      ? url.toString()
      : "";
  } catch {
    return "";
  }
}

const customApkDownloadUrl = trustedGitHubHttpsUrl(import.meta.env.VITE_APK_DOWNLOAD_URL || "");
const customAabDownloadUrl = trustedGitHubHttpsUrl(import.meta.env.VITE_AAB_DOWNLOAD_URL || "");
const customApkArtifactsUrl = trustedGitHubHttpsUrl(import.meta.env.VITE_APK_ARTIFACTS_URL || "");

export const APK_VERSION_IS_CONFIGURED = Boolean(import.meta.env.VITE_APK_VERSION);

export const APK_VERSION = import.meta.env.VITE_APK_VERSION || "web-preview";

const releaseAabUrl = buildReleaseAabUrl(APK_GITHUB_REPOSITORY, APK_VERSION);

export const APK_DOWNLOAD_URL = customApkDownloadUrl || latestDebugApkUrl || "/download";

export const AAB_DOWNLOAD_URL = customAabDownloadUrl || releaseAabUrl;

export const APK_DOWNLOAD_IS_DIRECT = Boolean(customApkDownloadUrl || latestDebugApkUrl);

export const AAB_DOWNLOAD_IS_DIRECT = Boolean(AAB_DOWNLOAD_URL);

export const APK_ARTIFACTS_URL =
  customApkArtifactsUrl ||
  buildReleaseArtifactsUrl(APK_GITHUB_REPOSITORY, APK_VERSION) ||
  buildApkArtifactsUrl(APK_GITHUB_REPOSITORY);

export const APK_RELEASE_DATE =
  import.meta.env.VITE_APK_RELEASE_DATE ||
  (APK_DOWNLOAD_IS_DIRECT ? "Latest GitHub APK release" : "Pending repository configuration");

export const APK_DOWNLOAD_SOURCE = customApkDownloadUrl
  ? "custom-url"
  : APK_GITHUB_REPOSITORY
    ? "github-release"
    : "missing-config";

export const AAB_DOWNLOAD_SOURCE = customAabDownloadUrl
  ? "custom-url"
  : releaseAabUrl
    ? "github-release"
    : "missing-config";

export const APK_DOWNLOAD_HOST = APK_DOWNLOAD_URL.startsWith("https://")
  ? new URL(APK_DOWNLOAD_URL).hostname
  : "this site";

/** Wear OS watch faces, published by .github/workflows/wear-os-faces.yml to a rolling release. */
export const WEAR_FACES_RELEASE_TAG = "wear-faces-latest";

export function buildWearFaceUrl(repository: string, fileName: string) {
  const normalized = normalizeGitHubRepository(repository);
  return normalized
    ? `https://github.com/${normalized}/releases/download/${WEAR_FACES_RELEASE_TAG}/${fileName}`
    : "";
}

export const AAB_DOWNLOAD_HOST = AAB_DOWNLOAD_URL.startsWith("https://")
  ? new URL(AAB_DOWNLOAD_URL).hostname
  : "this site";
