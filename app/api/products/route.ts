import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { products } from "@/lib/schema";
import { eq, and, desc } from "drizzle-orm";

const PAGE_SIZE = 12;

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get("page") || "1", 10);
  const offset = (page - 1) * PAGE_SIZE;

  try {
    const results = await db
      .select()
      .from(products)
      .where(and(eq(products.active, true), eq(products.showOnHome, true)))
      .orderBy(desc(products.id))
      .limit(PAGE_SIZE)
      .offset(offset);

    const totalCount = await db
      .select({ count: products.id })
      .from(products)
      .where(and(eq(products.active, true), eq(products.showOnHome, true)));

    const total = totalCount.length;
    const totalPages = Math.ceil(total / PAGE_SIZE);
    const hasMore = page < totalPages;

    return NextResponse.json({
      products: results,
      page,
      totalPages,
      total,
      hasMore,
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}