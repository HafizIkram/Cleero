export default function Home() {
  return (
    <div className="bg-background min-h-screen">
      <main className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-foreground mb-4 text-4xl font-bold">dziś</h1>
          <p className="text-muted-foreground mb-8 text-xl">
            A zero-cost, privacy-respecting web app that turns free-text brain-dumps into a
            prioritised daily to-do list using your own LLM API key
          </p>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-lg border p-6">
              <h2 className="mb-2 text-lg font-semibold">Privacy First</h2>
              <p className="text-muted-foreground text-sm">
                Your data stays yours. Use your own LLM API keys stored locally.
              </p>
            </div>

            <div className="rounded-lg border p-6">
              <h2 className="mb-2 text-lg font-semibold">AI-Powered</h2>
              <p className="text-muted-foreground text-sm">
                Transform brain-dumps into organized, prioritized tasks automatically.
              </p>
            </div>

            <div className="rounded-lg border p-6">
              <h2 className="mb-2 text-lg font-semibold">Zero Cost</h2>
              <p className="text-muted-foreground text-sm">
                Built on Supabase free tier with static hosting.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
