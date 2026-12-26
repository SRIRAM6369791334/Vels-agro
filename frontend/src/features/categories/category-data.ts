// Vels Agro — Enterprise Machinery Categories, Sub-categories & Model Compatibility

export interface MainCategory {
  id: string;
  brandId?: string | null;
  brandName?: string | null;
  name: string;
  slug: string;
  code: string;
  description: string;
  icon: string;
  accentColor: string;
  order: number;
  subCategoryCount: number;
  productCount: number;
  featured: boolean;
  active: boolean;
  bannerUrl?: string;
}

export interface SubCategory {
  id: string;
  parentId: string;
  parentName: string;
  name: string;
  slug: string;
  code: string;
  description: string;
  implementType: string;
  productCount: number;
  order: number;
  active: boolean;
  minHPRange?: string;
  bannerUrl?: string;
}

export interface MachineryModel {
  id: string;
  brandId: string;
  brandName: string;
  name: string;
  modelCode: string;
  horsePower: number;
  driveType: '2WD' | '4WD';
  ptoRPM: number;
  hitchCategory: 'Cat-1' | 'Cat-2' | 'Cat-3';
  price: number;
  imageUrl?: string;
}

export interface CompatibilityRule {
  modelId: string;
  implementId: string;
  status: 'compatible' | 'not_recommended' | 'incompatible';
  notes?: string;
}
