import { notFound } from 'next/navigation';
import { createClient, createAdminSupabaseClient } from '@/lib/supabase-server';
import ReviewFlow from './ReviewFlow';
import type { Metadata } from 'next';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata(_props: Props): Promise<Metadata> {
  return {
    title: 'Guru Prasad Digital Studio',
    description: 'Your exclusive content is waiting',
    robots: 'noindex, nofollow',
  };
}

export default async function SlugPage({ params }: Props) {
  const { slug } = await params;

  const supabase = await createClient();
  const { data: link, error } = await supabase
    .from('links')
    .select('id, slug, title, destination_url, gmaps_review_url')
    .eq('slug', slug)
    .single();

  if (!link || error) {
    notFound();
  }

  // Fire-and-forget click count increment
  const admin = createAdminSupabaseClient();
  admin.rpc('increment_click_count', { link_slug: slug });

  return <ReviewFlow link={link} />;
}
