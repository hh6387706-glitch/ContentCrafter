import { useState } from "react";
import UrlInputForm from "@/components/url-input-form";
import ScrapingSettings from "@/components/scraping-settings";
import ImportSettings from "@/components/import-settings";
import ContentPreview from "@/components/content-preview";
import LoadingState from "@/components/loading-state";
import EmptyState from "@/components/empty-state";
import RecentImports from "@/components/recent-imports";
import { Download } from "lucide-react";
import type { ScrapedContent } from "@shared/schema";

export default function Home() {
  const [scrapedContent, setScrapedContent] = useState<ScrapedContent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [scrapingSettings, setScrapingSettings] = useState({
    autoDetectContent: true,
    extractImages: true,
    findCtas: true,
    cleanMarkup: true,
  });
  const [importSettings, setImportSettings] = useState({
    postStatus: "draft" as const,
    category: "Uncategorized",
    author: "Current User",
    includeAttribution: true,
  });

  const handleScrapeComplete = (content: ScrapedContent) => {
    setScrapedContent(content);
    setIsLoading(false);
  };

  const handleScrapeStart = () => {
    setIsLoading(true);
    setScrapedContent(null);
  };

  const handleScrapeError = () => {
    setIsLoading(false);
  };

  return (
    <div className="wp-admin-style min-h-screen">
      {/* WordPress Admin Header */}
      <div className="bg-white dark:bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Download className="text-primary text-xl" />
              <h1 className="text-2xl font-semibold text-foreground">Content Scraper & Importer</h1>
            </div>
            <div className="text-sm text-muted-foreground">WordPress Plugin v1.0</div>
          </div>
        </div>
      </div>

      {/* Main Admin Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: URL Input & Settings */}
          <div className="lg:col-span-1 space-y-6">
            <UrlInputForm 
              onScrapeStart={handleScrapeStart}
              onScrapeComplete={handleScrapeComplete}
              onScrapeError={handleScrapeError}
              scrapingSettings={scrapingSettings}
            />
            
            <ScrapingSettings 
              settings={scrapingSettings}
              onChange={setScrapingSettings}
            />
            
            <ImportSettings 
              settings={importSettings}
              onChange={setImportSettings}
            />
          </div>

          {/* Right Column: Content Preview & Selection */}
          <div className="lg:col-span-2 space-y-6">
            {isLoading && <LoadingState />}
            
            {!isLoading && !scrapedContent && <EmptyState />}
            
            {!isLoading && scrapedContent && (
              <ContentPreview 
                content={scrapedContent}
                importSettings={importSettings}
              />
            )}
          </div>
        </div>

        {/* Recent Imports Section */}
        <div className="mt-12">
          <RecentImports />
        </div>
      </div>
    </div>
  );
}
