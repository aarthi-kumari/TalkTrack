import { Button } from "@/components/ui/button";

type QueryErrorProps = {
	message: string;
	onRetry: () => void;
};

export function QueryError({ message, onRetry }: QueryErrorProps) {
	return (
		<div className="flex flex-col items-start gap-3 rounded-md border bg-muted px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
			<p className="text-sm text-muted-foreground">{message}</p>
			<Button
				type="button"
				variant="outline"
				className="h-9 bg-background text-sm font-medium"
				onClick={onRetry}
			>
				Retry
			</Button>
		</div>
	);
}
