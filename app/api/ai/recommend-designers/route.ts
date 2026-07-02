import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Helper to safely parse numbers
const parseNum = (val: any, defaultVal = 0) => {
  const parsed = Number(val);
  return isNaN(parsed) ? defaultVal : parsed;
};

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const briefId = searchParams.get('briefId');
  const limitParam = searchParams.get('limit') || '5';
  const minMatchParam = searchParams.get('minMatch') || '0';
  
  const limit = parseInt(limitParam, 10);
  const minMatch = parseInt(minMatchParam, 10);

  if (!briefId) {
    return NextResponse.json({ success: false, error: 'briefId is required' }, { status: 400 });
  }

  try {
    // 1. Fetch brief data
    const { data: brief, error: briefError } = await supabase
      .from('briefs')
      .select('*')
      .eq('id', briefId)
      .single();

    if (briefError || !brief) {
      return NextResponse.json({ success: false, error: 'Brief not found' }, { status: 404 });
    }

    const budget = parseNum(brief.budget, 0);
    const category = brief.category?.toLowerCase() || '';
    const aiKeywords: string[] = brief.ai_keywords || [];
    const aiSuggestedSkills: string[] = brief.ai_suggested_skills || [];
    const targetSkills = [...new Set([...aiKeywords, ...aiSuggestedSkills])].map(s => s.toLowerCase());

    // 2. Fetch active service packages with their designers and portfolios
    const { data: packages, error: packagesError } = await supabase
      .from('service_packages')
      .select(`
        id, service_name, category, price, min_price, max_price, description,
        designer:designers (
          id, user_id, rating, total_reviews, skills, specialty,
          profile:profiles ( id, full_name, avatar_url ),
          portfolios ( id, title, image_url )
        )
      `)
      .eq('is_active', true);

    if (packagesError) {
      console.error('Packages query error:', packagesError);
      return NextResponse.json({ success: false, error: 'Failed to fetch designers data' }, { status: 500 });
    }

    // 3. Evaluate each package and calculate scores
    const results = [];

    for (const pkg of (packages || [])) {
      // Supabase join responses might be arrays or objects depending on the schema relations.
      const designerObj = Array.isArray(pkg.designer) ? pkg.designer[0] : pkg.designer;
      if (!designerObj) continue;

      const profileObj = Array.isArray(designerObj.profile) ? designerObj.profile[0] : designerObj.profile;
      const portfolios = Array.isArray(designerObj.portfolios) ? designerObj.portfolios : (designerObj.portfolios ? [designerObj.portfolios] : []);

      // Calculate Budget Score (0-30)
      let budgetScore = 0;
      let priceMatchStatus = 'above_budget';
      // Use price if available (new schema), fallback to min_price (legacy)
      const effectivePrice = parseNum(pkg.price ?? pkg.min_price);
      const minPrice = effectivePrice;
      const maxPrice = parseNum(pkg.max_price ?? pkg.price);

      if (effectivePrice === 0 || budget >= minPrice) {
        budgetScore = 30; // Within budget or more than enough
        priceMatchStatus = 'within_budget';
      } else {
        // Budget is lower than min price
        const ratio = budget / minPrice;
        budgetScore = Math.max(0, ratio * 30);
        
        if (ratio >= 0.8) {
          priceMatchStatus = 'slightly_above_budget';
        } else {
          priceMatchStatus = 'above_budget';
        }
      }

      // Calculate Category Score (0-30)
      let categoryScore = 0;
      const pkgCategory = pkg.category?.toLowerCase() || '';
      if (category && (pkgCategory.includes(category) || category.includes(pkgCategory))) {
        categoryScore = 30;
      } else if (category && (pkg.description?.toLowerCase().includes(category) || designerObj.specialty?.toLowerCase().includes(category))) {
        categoryScore = 15;
      }

      // Calculate Skills Score (0-25)
      let skillsScore = 0;
      const designerSkills: string[] = (designerObj.skills || []).map((s: string) => s.toLowerCase());
      if (targetSkills.length > 0) {
        let matchCount = 0;
        targetSkills.forEach(target => {
          if (designerSkills.some(ds => ds.includes(target) || target.includes(ds))) {
            matchCount++;
          }
        });
        skillsScore = Math.min(25, (matchCount / targetSkills.length) * 25);
      } else {
        // If no skills to match, base it slightly on category match
        skillsScore = categoryScore > 0 ? 15 : 10; 
      }

      // Calculate Rating Score (0-15)
      const rating = parseNum(designerObj.rating, 0);
      const ratingScore = (rating / 5) * 15;

      // Total Score
      const totalScore = Math.round(budgetScore + categoryScore + skillsScore + ratingScore);

      // Generate reason
      let reason = `Designer ini direkomendasikan karena `;
      if (categoryScore >= 15) reason += `kategori layanannya sesuai, `;
      if (priceMatchStatus === 'within_budget') reason += `harganya cocok dengan budget Anda, `;
      if (rating >= 4.5) reason += `serta memiliki reputasi yang sangat baik.`;

      results.push({
        designer_id: designerObj.id,
        user_id: designerObj.user_id,
        full_name: profileObj?.full_name || 'Unknown Designer',
        specialty: designerObj.specialty,
        rating: rating,
        total_reviews: designerObj.total_reviews,
        avatar_url: profileObj?.avatar_url || null,
        
        match_score: totalScore,
        match_breakdown: {
          budget: Math.round(budgetScore),
          category: Math.round(categoryScore),
          skills: Math.round(skillsScore),
          rating: Math.round(ratingScore)
        },
        
        reason: reason.replace(/,\s*$/, '.'),
        price_match_status: priceMatchStatus,
        portfolio_count: portfolios.length,

        matched_package: {
          id: pkg.id,
          service_name: pkg.service_name,
          category: pkg.category,
          price: (pkg as any).price ?? minPrice,
          min_price: minPrice,
          max_price: maxPrice,
          description: pkg.description
        },
        skills: designerObj.skills || [],
        portfolio: portfolios.slice(0, 3).map((p: any) => ({
          id: p.id,
          title: p.title,
          image_url: p.image_url
        }))
      });
    }

    // 4. Sort, filter unique designers, and limit
    // We only want the best matching package per designer
    const uniqueDesignersMap = new Map();
    for (const res of results) {
      const existing = uniqueDesignersMap.get(res.designer_id);
      if (!existing || res.match_score > existing.match_score) {
        uniqueDesignersMap.set(res.designer_id, res);
      }
    }

    let finalResults = Array.from(uniqueDesignersMap.values());
    
    // Apply filters
    finalResults = finalResults.filter(r => r.match_score >= minMatch);
    
    // Apply sorting
    finalResults.sort((a, b) => b.match_score - a.match_score);
    
    // Apply limit
    finalResults = finalResults.slice(0, limit);

    return NextResponse.json({
      success: true,
      brief_title: brief.title,
      brief_budget: budget,
      data: finalResults
    });

  } catch (error: any) {
    console.error('Recommendation API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
