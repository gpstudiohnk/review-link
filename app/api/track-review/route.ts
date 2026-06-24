import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase-server';

export async function POST(request: NextRequest) {
  const { slug } = await request.json();

  if (!slug) {
    return NextResponse.json({ error: 'Slug required' }, { status: 400 });
  }

  const admin = createAdminSupabaseClient();
  await admin.rpc('increment_review_click', { link_slug: slug });

  return NextResponse.json({ success: true });
}
