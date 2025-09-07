import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Link, Search } from "lucide-react";
import type { ScrapedContent, ScrapeRequest } from "@shared/schema";

interface UrlInputFormProps {
  onScrapeStart: () => void;
  onScrapeComplete: (content: ScrapedContent) => void;
  onScrapeError: () => void;
  scrapingSettings: {
    autoDetectContent: boolean;
    extractImages: boolean;
    findCtas: boolean;
    cleanMarkup: boolean;
  };
}

export default function UrlInputForm({ 
  onScrapeStart, 
  onScrapeComplete, 
  onScrapeError,
  scrapingSettings 
}: UrlInputFormProps) {
  const [url, setUrl] = useState("");
  const [includeAttribution, setIncludeAttribution] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!url) {
      toast({
        title: "URL Required",
        description: "Please enter a website URL to scrape",
        variant: "destructive",
      });
      return;
    }

    try {
      new URL(url);
    } catch {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid website URL",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    onScrapeStart();

    try {
      const scrapeData: ScrapeRequest = {
        url,
        ...scrapingSettings,
      };

      const response = await apiRequest("POST", "/api/scrape", scrapeData);
      const content = await response.json();
      
      onScrapeComplete(content);
      
      toast({
        title: "Content Scraped Successfully",
        description: `Extracted content from ${new URL(url).hostname}`,
      });
    } catch (error) {
      console.error("Scraping error:", error);
      onScrapeError();
      
      toast({
        title: "Scraping Failed",
        description: error instanceof Error ? error.message : "Failed to scrape content from the website",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card data-testid="card-url-input-form">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Link className="text-primary mr-2 h-5 w-5" />
          Website URL
        </CardTitle>
        <p className="text-sm text-muted-foreground">Enter the URL of the content you want to scrape</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="website-url" className="text-sm font-medium text-foreground">
              Website URL <span className="text-destructive">*</span>
            </Label>
            <Input
              id="website-url"
              type="url"
              placeholder="https://example.com/article"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="mt-2"
              required
              data-testid="input-website-url"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox
              id="attribution"
              checked={includeAttribution}
              onCheckedChange={setIncludeAttribution}
              data-testid="checkbox-attribution"
            />
            <Label htmlFor="attribution" className="text-sm text-foreground">
              Include source attribution
            </Label>
          </div>
          
          <Button 
            type="submit" 
            className="w-full flex items-center justify-center"
            disabled={isSubmitting}
            data-testid="button-analyze-content"
          >
            <Search className="mr-2 h-4 w-4" />
            {isSubmitting ? "Analyzing..." : "Analyze Content"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
