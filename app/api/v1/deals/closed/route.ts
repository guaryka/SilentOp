import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient, createClient } from '@/lib/supabase/server'
import { z } from 'zod'

// Helper normalize Object Key to support both PascalCase & camelCase
function normalizeDealInput(item: Record<string, any>) {
  return {
    accountNumber: String(item.AccountNumber ?? item.accountNumber ?? item.account_number ?? item.AccountId ?? item.account_id ?? ''),
    ticket: String(item.Ticket ?? item.ticket ?? item.PositionId ?? item.position_id ?? item.DealTicket ?? item.deal_ticket ?? ''),
    symbol: String(item.Symbol ?? item.symbol ?? '').toUpperCase(),
    direction: String(item.Direction ?? item.direction ?? item.Type ?? item.type ?? '').toLowerCase(),
    lots: Number(item.Lots ?? item.lots ?? item.Volume ?? item.volume ?? 0),
    openPrice: Number(item.OpenPrice ?? item.openPrice ?? item.open_price ?? 0),
    closePrice: Number(item.ClosePrice ?? item.closePrice ?? item.close_price ?? 0),
    profit: Number(item.Profit ?? item.profit ?? 0),
    commission: Number(item.Commission ?? item.commission ?? 0),
    swap: Number(item.Swap ?? item.swap ?? 0),
    openTime: item.OpenTime ?? item.openTime ?? item.open_time ?? item.ClosedAt ?? item.closedAt ?? item.close_time,
    closeTime: item.CloseTime ?? item.closeTime ?? item.close_time ?? item.ClosedAt ?? item.closedAt ?? item.open_time,
  }
}

// Zod Schema cho 1 item ClosedDealRequest
const closedDealSchema = z.object({
  accountNumber: z.string().min(1, 'AccountNumber is required'),
  ticket: z.string().min(1, 'Ticket (PositionId) is required'),
  symbol: z.string().min(1, 'Symbol is required'),
  direction: z.enum(['buy', 'sell'], { message: 'Direction must be "buy" or "sell"' }),
  lots: z.number().positive('Lots must be greater than 0'),
  openPrice: z.number().nonnegative('OpenPrice must be non-negative'),
  closePrice: z.number().nonnegative('ClosePrice must be non-negative'),
  profit: z.number(),
  commission: z.number().default(0),
  swap: z.number().default(0),
  openTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid openTime format',
  }),
  closeTime: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid closeTime format',
  }),
})

// Tính pips tự động
function calculatePips(symbol: string, direction: 'buy' | 'sell', openPrice: number, closePrice: number): number {
  if (openPrice === 0 || closePrice === 0) return 0
  const diff = closePrice - openPrice
  const multiplier = direction === 'buy' ? 1 : -1
  
  if (symbol.includes('JPY')) {
    return Number((diff * 100 * multiplier).toFixed(1))
  } else if (symbol.includes('XAU') || symbol.includes('GOLD')) {
    return Number((diff * 10 * multiplier).toFixed(1))
  } else {
    return Number((diff * 10000 * multiplier).toFixed(1))
  }
}

export async function POST(request: NextRequest) {
  try {
    // 1. Bắt buộc kiểm tra API Key trong headers
    const authHeader = request.headers.get('authorization')
    const apiKeyHeader = request.headers.get('x-api-key')
    
    let apiKey = apiKeyHeader
    if (!apiKey && authHeader && authHeader.startsWith('Bearer ')) {
      apiKey = authHeader.substring(7).trim()
    }

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized: Missing API Key in headers (X-API-Key or Bearer token)',
        },
        { status: 401 }
      )
    }

    // 2. Parse Body (Hỗ trợ cả Object đơn & Mảng Array cho Batch Sync)
    const rawBody = await request.json()
    const rawItems = Array.isArray(rawBody) ? rawBody : [rawBody]

    if (rawItems.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Empty payload provided' },
        { status: 400 }
      )
    }

    // 3. Chuẩn hóa & Validate Items
    const validatedItems: z.infer<typeof closedDealSchema>[] = []
    const validationErrors: string[] = []

    for (let i = 0; i < rawItems.length; i++) {
      const normalized = normalizeDealInput(rawItems[i])
      const parseResult = closedDealSchema.safeParse(normalized)
      if (!parseResult.success) {
        const errorMessages = parseResult.error.issues.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ')
        validationErrors.push(`Item [${i}] (Ticket: ${normalized.ticket || 'N/A'}): ${errorMessages}`)
      } else {
        validatedItems.push(parseResult.data)
      }
    }

    if (validatedItems.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed for all items in request',
          details: validationErrors,
        },
        { status: 400 }
      )
    }

    // 4. Đối soát 2 lớp: API Key + AccountNumber
    let supabase = createServiceRoleClient()
    
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      supabase = (await createClient()) as any
    }

    const targetAccountNumber = validatedItems[0].accountNumber

    // Phải khớp CẢ API Key VÀ Account ID trong cùng 1 bản ghi
    const { data: account, error: accountError } = await supabase
      .from('trading_accounts')
      .select('id, user_id, account_id')
      .eq('api_key_encrypted', apiKey)
      .eq('account_id', targetAccountNumber)
      .single()

    if (accountError || !account) {
      return NextResponse.json(
        {
          success: false,
          error: 'Forbidden: Invalid API Key or AccountNumber does not match credentials.',
        },
        { status: 403 }
      )
    }

    const userId = account.user_id
    const accountId = account.id

    // 5. Chuẩn bị bản ghi Insert/Update cho bảng `trades`
    const tradesToUpsert = validatedItems.map(item => {
      const openTimeDate = new Date(item.openTime)
      const closeTimeDate = new Date(item.closeTime)
      const durationMinutes = Math.max(
        0,
        Math.round((closeTimeDate.getTime() - openTimeDate.getTime()) / (1000 * 60))
      )
      const pips = calculatePips(item.symbol, item.direction, item.openPrice, item.closePrice)

      return {
        user_id: userId,
        account_id: accountId,
        ticket: item.ticket, // PositionId
        symbol: item.symbol,
        direction: item.direction,
        open_price: item.openPrice,
        close_price: item.closePrice,
        lots: item.lots,
        profit: item.profit,
        commission: item.commission,
        swap: item.swap,
        open_time: openTimeDate.toISOString(),
        close_time: closeTimeDate.toISOString(),
        pips: pips,
        duration_minutes: durationMinutes,
      }
    })

    // 6. Thực hiện Batch Upsert vào Supabase
    // Unique Constraint: UNIQUE(ticket, user_id)
    const { data: upsertData, error: upsertError } = await supabase
      .from('trades')
      .upsert(tradesToUpsert, {
        onConflict: 'ticket,user_id',
        ignoreDuplicates: false,
      })
      .select('id, ticket, symbol, direction, profit, close_time')

    if (upsertError) {
      console.error('[API Deals Closed] Upsert Error:', upsertError)
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to upsert trade records into database',
          details: upsertError.message,
        },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: `Successfully processed ${tradesToUpsert.length} deal(s)`,
        processed: tradesToUpsert.length,
        skippedOrFailed: rawItems.length - validatedItems.length,
        validationErrors: validationErrors.length > 0 ? validationErrors : undefined,
        data: upsertData,
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error('[API Deals Closed] Unexpected Error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal Server Error',
        details: error?.message || String(error),
      },
      { status: 500 }
    )
  }
}
