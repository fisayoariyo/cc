import { createMarketingPageLoader } from '@/components/landing/lazy-marketing-page';
import { propertyRowToRecord } from '@/lib/mappers/property';
import { getActiveProperties } from '@/lib/supabase/data';
import { INITIAL_PROPERTIES } from '@/data/properties';
import { formatNaira } from '@/lib/format';

const RealEstatePage = createMarketingPageLoader(() => import('@/components/pages/RealEstatePage'));

export default async function Page() {
  const rows = await getActiveProperties();
  const activeProperties = [...rows]
    .sort((a, b) => Number(b.is_featured) - Number(a.is_featured))
    .slice(0, 3)
    .map(propertyRowToRecord);
  const sampleProperties = INITIAL_PROPERTIES
    .filter((property) => property.status === 'published' && property.featured)
    .slice(0, 3)
    .map((property) => ({
      ...property,
      price: formatNaira(Number(property.price.replace(/[^\d.]/g, ''))),
    }));
  const featuredProperties = activeProperties.length > 0 ? activeProperties : sampleProperties;

  return <RealEstatePage featuredProperties={featuredProperties} />;
}
