export interface Brand {
  id: number;
  name: string;
}

export interface VehicleModel {
  id: number;
  brand: Brand;
  name: string;
}

export interface VehicleImage {
  id: number;
  image: string;
  caption: string;
}

export interface Vehicle {
  id: number;
  model: VehicleModel;
  year: number;
  color: string;
  status: string;
  images: VehicleImage[];
}
