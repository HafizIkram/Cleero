export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            dziś
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            A zero-cost, privacy-respecting web app that turns free-text brain-dumps 
            into a prioritised daily to-do list using your own LLM API key
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <div className="p-6 border rounded-lg">
              <h2 className="text-lg font-semibold mb-2">Privacy First</h2>
              <p className="text-sm text-muted-foreground">
                Your data stays yours. Use your own LLM API keys stored locally.
              </p>
            </div>
            
            <div className="p-6 border rounded-lg">
              <h2 className="text-lg font-semibold mb-2">AI-Powered</h2>
              <p className="text-sm text-muted-foreground">
                Transform brain-dumps into organized, prioritized tasks automatically.
              </p>
            </div>
            
            <div className="p-6 border rounded-lg">
              <h2 className="text-lg font-semibold mb-2">Zero Cost</h2>
              <p className="text-sm text-muted-foreground">
                Built on Supabase free tier with static hosting.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
