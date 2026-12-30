import { HOSTS } from '@/constants/index'
import BaseRequest from '@/utils/request'

export interface Fixture {
	id: number
	matchDate: string
	competition: string
	season: string
	stage: string
	homeTeamId: number
	homeName: string
	homeLogo: string | null
	homeScore: number
	awayTeamId: number
	awayName: string
	awayLogo: string | null
	awayScore: number
	stadium: string | null
}

export interface Appearance {
	playerId: number
	name: string
	avatar: string | null
	teamId: number
	starter: boolean
	shirtNumber: number | null
	positionName: string | null
}

export interface Formation {
	code: string
	source: 'recorded' | 'inferred' | 'default'
	rows: (number | null)[][]
}

export interface MatchDetail extends Fixture {
	summary: string | null
	lineup: Appearance[]
	homeFormation?: Formation
	awayFormation?: Formation
}

export interface PlayerDetail extends Appearance {
	originalName: string | null
	birthDate: string | null
	nationality: string | null
	bio: string | null
	season: string
	teamName: string
	matchDate: string
}

const matches = '/user/football/matches'

class FootballService extends BaseRequest {
	constructor() {
		super({ hostKey: HOSTS.TARO_API_BASE })
	}

	getMatches(data: { year: number; competition: string; page: number }) {
		return this.get<{ total: number; records: Fixture[] }>({ url: matches, data })
	}

	getMatch(matchId: number) {
		return this.get<MatchDetail>({ url: matches + '/' + matchId })
	}

	getPlayer(matchId: number, playerId: number) {
		return this.get<PlayerDetail>({ url: matches + '/' + matchId + '/players/' + playerId })
	}
}

export default new FootballService()
