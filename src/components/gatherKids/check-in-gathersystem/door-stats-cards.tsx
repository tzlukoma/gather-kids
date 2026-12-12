'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { DoorStats } from '@/lib/door-check-in';

interface DoorStatsCardsProps {
	stats: DoorStats;
}

export function DoorStatsCards({ stats }: DoorStatsCardsProps) {
	return (
		<section
			aria-label="Check-in summary"
			className="grid gap-3 md:gap-4 sm:grid-cols-2 lg:grid-cols-3">
			<Card className="h-full">
				<CardHeader className="pb-2">
					<CardTitle className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
						On site now
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="text-3xl font-bold">
						{stats.onSite}
						<span className="text-base font-medium text-muted-foreground">
							{' '}
							of {stats.total}
						</span>
					</div>
				</CardContent>
			</Card>
			<Card className="h-full">
				<CardHeader className="pb-2">
					<CardTitle className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
						Not checked in
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="flex items-baseline gap-2">
						<span className="text-3xl font-bold">{stats.notCheckedIn}</span>
						{stats.checkedInElsewhere > 0 && (
							<span className="text-xs text-muted-foreground">
								{stats.checkedInElsewhere} in another event
							</span>
						)}
					</div>
				</CardContent>
			</Card>
			<Card className="h-full">
				<CardHeader className="pb-2">
					<CardTitle className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
						Open incidents
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="flex items-baseline gap-2">
						<span
							className={`text-3xl font-bold ${
								stats.openIncidents > 0 ? 'text-destructive' : ''
							}`}>
							{stats.openIncidents}
						</span>
						<span className="text-xs text-muted-foreground">
							{stats.openIncidents > 0
								? 'needs admin acknowledgment'
								: 'nothing needs acknowledgment'}
						</span>
					</div>
				</CardContent>
			</Card>
		</section>
	);
}
