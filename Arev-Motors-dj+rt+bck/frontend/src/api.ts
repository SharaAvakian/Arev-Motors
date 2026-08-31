import type { Brand, Vehicle } from "./types";

const API_BASE = "http://127.0.0.1:8000/api";

export async function getVehicles(brandId?: number): Promise<Vehicle[]> {
  const url = brandId ? `${API_BASE}/vehicles/?brand=${brandId}` : `${API_BASE}/vehicles/`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch vehicles: ${response.status}`);
  }
  return response.json();
}

export async function getVehicle(id: number): Promise<Vehicle> {
  const response = await fetch(`${API_BASE}/vehicles/${id}/`);
  if (!response.ok) {
    throw new Error(`Failed to fetch vehicle: ${response.status}`);
  }
  return response.json();
}

export async function getBrands(): Promise<Brand[]> {
  const response = await fetch(`${API_BASE}/brands/`);
  if (!response.ok) {
    throw new Error(`Failed to fetch brands: ${response.status}`);
  }
  return response.json();
}
