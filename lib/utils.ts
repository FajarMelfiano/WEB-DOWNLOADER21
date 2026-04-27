import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatRelativeTime(input: string) {
  const timestamp = new Date(input).getTime();
  const deltaInMinutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));

  if (deltaInMinutes < 1) {
    return "just now";
  }

  if (deltaInMinutes < 60) {
    return `${deltaInMinutes}m ago`;
  }

  const hours = Math.floor(deltaInMinutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  return `${Math.floor(hours / 24)}d ago`;
}

export function normalizeUrl(input: string) {
  const url = new URL(input.trim());
  url.hash = "";
  return url.toString();
}

export function slugifyFileName(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
