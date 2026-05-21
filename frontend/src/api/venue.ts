import api from '../lib/api';

export interface VenueType {
  id: number;
  name: string;
  icon: string;
}

export interface VenueItem {
  id: number;
  name: string;
  typeId: number;
  images: string;
  area: string;
  address: string;
  x: number;
  y: number;
  avgPrice: number;
  sold: number;
  comments: number;
  score: number;
  openHours: string;
  capacity?: number;
  distance?: number;
}

export interface VenuePageResult {
  list: VenueItem[];
  total: number;
}

export function getVenueTypes() {
  return api.get<any, { success: boolean; data: VenueType[] }>('/venue-type/list');
}

export function getVenuesByType(typeId: number, current = 1, x?: number, y?: number) {
  return api.get<any, { success: boolean; data: VenuePageResult }>('/venue/of/type', {
    params: { typeId, current, x, y },
  });
}

export function searchVenues(name: string, current = 1) {
  return api.get<any, { success: boolean; data: VenuePageResult }>('/venue/of/name', {
    params: { name, current },
  });
}

export function getVenueById(id: number) {
  return api.get<any, { success: boolean; data: VenueItem }>(`/venue/${id}`);
}
