import { Controller, Get, Param, Query } from '@nestjs/common'

import { RiskService } from './risk.service'

/** Numeric query parameter; anything that is not a finite number counts as absent, so the service default and clamp apply. */
const num = (v?: string): number | undefined => {
    if (v === undefined || v.trim() === '') return undefined
    const n = Number(v)
    return Number.isFinite(n) ? n : undefined
}

/**
 * Bid-rigging risk API (read-only, public).
 *   GET /api/risk/summary
 *   GET /api/risk/ranking?limit&offset&minTenders&excludeKnown&fullCoverageOnly&q&region
 *   GET /api/risk/feature-norms             (median / p90 of each feature, "typical company")
 *   GET /api/risk/regions?minTenders        (per-oblast aggregates for the map)
 *   GET /api/risk/backtest                  (retrospective cutoffs)
 *   GET /api/risk/backtest/:year?limit&fullCoverageOnly
 *   GET /api/risk/company/:edrpou
 *   GET /api/risk/company/:edrpou/graph?limit   (limit up to 300)
 *   GET /api/risk/company/:edrpou/evidence      (tenders behind each signal)
 *   GET /api/risk/tender/:id        (numeric id, hex prozorroId or UA-YYYY-... tenderID)
 */
@Controller('api/risk')
export class RiskController {
    constructor(private readonly riskService: RiskService) {}

    @Get('summary')
    summary() {
        return this.riskService.summary()
    }

    @Get('ranking')
    ranking(
        @Query('limit') limit?: string,
        @Query('offset') offset?: string,
        @Query('minTenders') minTenders?: string,
        @Query('excludeKnown') excludeKnown?: string,
        @Query('fullCoverageOnly') fullCoverageOnly?: string,
        @Query('q') q?: string,
        @Query('region') region?: string,
    ) {
        return this.riskService.ranking({
            limit: num(limit),
            offset: num(offset),
            minTenders: num(minTenders),
            excludeKnown: excludeKnown === '1' || excludeKnown === 'true',
            fullCoverageOnly: fullCoverageOnly === '1' || fullCoverageOnly === 'true',
            q,
            region,
        })
    }

    @Get('feature-norms')
    featureNorms() {
        return this.riskService.featureNorms()
    }

    @Get('regions')
    regions(@Query('minTenders') minTenders?: string) {
        return this.riskService.regions(num(minTenders))
    }

    @Get('backtest')
    backtests() {
        return this.riskService.backtests()
    }

    @Get('backtest/:year')
    backtest(@Param('year') year: string, @Query('limit') limit?: string, @Query('fullCoverageOnly') fullCoverageOnly?: string, @Query('minTenders') minTenders?: string) {
        return this.riskService.backtest(Number(year), {
            limit: num(limit),
            fullCoverageOnly: fullCoverageOnly === undefined ? true : fullCoverageOnly === '1' || fullCoverageOnly === 'true',
            minTenders: num(minTenders),
        })
    }

    @Get('company/:edrpou/history')
    history(@Param('edrpou') edrpou: string) {
        return this.riskService.companyHistory(edrpou.trim())
    }

    @Get('company/:edrpou')
    company(@Param('edrpou') edrpou: string) {
        return this.riskService.company(edrpou.trim())
    }

    @Get('company/:edrpou/graph')
    graph(@Param('edrpou') edrpou: string, @Query('limit') limit?: string) {
        return this.riskService.graph(edrpou.trim(), num(limit))
    }

    @Get('company/:edrpou/evidence')
    evidence(@Param('edrpou') edrpou: string) {
        return this.riskService.evidence(edrpou.trim())
    }

    @Get('tender/:id')
    tender(@Param('id') id: string) {
        return this.riskService.tender(id.trim())
    }
}
