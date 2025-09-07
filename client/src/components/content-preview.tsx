import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Globe, 
  Type, 
  Image, 
  AlignLeft, 
  MousePointer, 
  Eye, 
  Download, 
  CheckCircle,
  ExternalLink,
  ExpandIcon,
  EditIcon
} from "lucide-react";
import type { ScrapedContent, ImportRequest } from "@shared/schema";

interface ContentPreviewProps {
  content: ScrapedContent;
  importSettings: {
    postStatus: "draft" | "publish" | "private";
    category: string;
    author: string;
    includeAttribution: boolean;
  };
}

export default function ContentPreview({ content, importSettings }: ContentPreviewProps) {
  const [selections, setSelections] = useState({
    includeTitle: true,
    includeFeaturedImage: true,
    includeContent: true,
    includeCtas: true,
  });
  const [isImporting, setIsImporting] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);
  const { toast } = useToast();

  const updateSelection = (key: keyof typeof selections, value: boolean) => {
    setSelections(prev => ({ ...prev, [key]: value }));
  };

  const handleImport = async () => {
    if (!content.id) {
      toast({
        title: "Import Error",
        description: "No content available to import",
        variant: "destructive",
      });
      return;
    }

    setIsImporting(true);

    try {
      const importData: ImportRequest = {
        scrapedContentId: content.id,
        ...selections,
        ...importSettings,
      };

      const response = await apiRequest("POST", "/api/import", importData);
      await response.json();
      
      setImportSuccess(true);
      
      // Invalidate imports query to refresh the recent imports list
      queryClient.invalidateQueries({ queryKey: ['/api/imports'] });
      
      toast({
        title: "Content Imported Successfully",
        description: "New draft post has been created and is ready for editing",
      });
    } catch (error) {
      console.error("Import error:", error);
      toast({
        title: "Import Failed",
        description: error instanceof Error ? error.message : "Failed to import content",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };

 const formatDate = (date: Date | string | null | undefined) => {
  if (!date) return "Unknown";

  // Convert string to Date if needed
  const d = date instanceof Date ? date : new Date(date);

  // Check if date is valid
  if (isNaN(d.getTime())) return "Unknown";

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(d);
};


  const getHostname = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  return (
    <div className="space-y-6 fade-in" data-testid="div-content-preview">
      
      {/* Source Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Globe className="text-primary mr-2 h-5 w-5" />
            Source Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 bg-muted rounded border flex items-center justify-center">
              <Globe className="text-muted-foreground text-sm" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">
                {content.siteTitle || getHostname(content.url)}
              </h3>
              <p className="text-sm text-muted-foreground break-all">
                {content.url}
              </p>
              <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                <span>Scraped: {formatDate(content.scrapedAt)}</span>
                <span>•</span>
                <span className="text-green-600">✓ Content found</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Title Selection */}
      {content.title && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center">
              <Type className="text-primary mr-2 h-5 w-5" />
              Title
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Switch
                checked={selections.includeTitle}
                onCheckedChange={(checked) => updateSelection('includeTitle', checked)}
                data-testid="switch-include-title"
              />
              <Label className="text-sm text-muted-foreground">Include</Label>
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-muted/30 rounded-md p-4 border-l-4 border-primary">
              <h4 className="text-lg font-semibold text-foreground">
                {content.title}
              </h4>
              <p className="text-sm text-muted-foreground mt-2">
                Source: &lt;h1&gt; tag | Confidence: High
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Featured Image Selection */}
      {content.featuredImage && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center">
              <Image className="text-primary mr-2 h-5 w-5" />
              Featured Image
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Switch
                checked={selections.includeFeaturedImage}
                onCheckedChange={(checked) => updateSelection('includeFeaturedImage', checked)}
                data-testid="switch-include-featured-image"
              />
              <Label className="text-sm text-muted-foreground">Include</Label>
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-muted/30 rounded-md p-4 border-l-4 border-primary">
              <div className="flex items-start space-x-4">
                <img 
                  src={content.featuredImage.url}
                  alt={content.featuredImage.alt || "Featured image"}
                  className="w-32 h-20 object-cover rounded-md border border-border"
                  onError={(e) => {
                    e.currentTarget.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMjAiIHZpZXdCb3g9IjAgMCAzMiAyMCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjIwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xMiA4SDE2VjEySDE2VjhaTTggOEgxMlYxMkg4VjhaTTIwIDhIMjRWMTJIMjBWOFoiIGZpbGw9IiM5Q0EzQUYiLz4KPC9zdmc+";
                  }}
                />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {content.featuredImage.alt || "Featured Image"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {content.featuredImage.width && content.featuredImage.height ? 
                      `Size: ${content.featuredImage.width}x${content.featuredImage.height} | ` : ''
                    }Format: Image | Source: Featured image
                  </p>
                  <p className="text-xs text-muted-foreground break-all">
                    {content.featuredImage.url}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Selection */}
      {content.content && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center">
              <AlignLeft className="text-primary mr-2 h-5 w-5" />
              Main Content
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Switch
                checked={selections.includeContent}
                onCheckedChange={(checked) => updateSelection('includeContent', checked)}
                data-testid="switch-include-content"
              />
              <Label className="text-sm text-muted-foreground">Include</Label>
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-muted/30 rounded-md p-4 border-l-4 border-primary">
              <div className="content-preview prose prose-sm max-w-none">
                <div className="text-foreground whitespace-pre-line">
                  {content.content.length > 500 
                    ? content.content.substring(0, 500) + '...'
                    : content.content
                  }
                </div>
                {content.content.length > 500 && (
                  <p className="text-muted-foreground text-sm mt-4">
                    <em>Content truncated for preview. Full article contains {content.wordCount || 0} words.</em>
                  </p>
                )}
              </div>
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground">
                  Source: &lt;article&gt; tag | Word count: {content.wordCount || 0} | Confidence: High
                </p>
               
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Call-to-Actions Selection */}
      {content.ctas && content.ctas.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center">
              <MousePointer className="text-primary mr-2 h-5 w-5" />
              Call-to-Actions <span className="text-sm font-normal text-muted-foreground">({content.ctas.length} found)</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Switch
                checked={selections.includeCtas}
                onCheckedChange={(checked) => updateSelection('includeCtas', checked)}
                data-testid="switch-include-ctas"
              />
              <Label className="text-sm text-muted-foreground">Include</Label>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {content.ctas.map((cta, index) => (
              <div key={index} className={`bg-muted/30 rounded-md p-4 border-l-4 ${cta.type === 'primary' ? 'border-primary' : 'border-secondary'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className={`inline-block w-2 h-2 rounded-full ${cta.type === 'primary' ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                    <span className="text-sm font-medium text-foreground">
                      {cta.type === 'primary' ? 'Primary' : 'Secondary'} CTA
                    </span>
                  </div>
                </div>
                <div className={`${cta.type === 'primary' ? 'bg-primary/10 border-primary/20' : 'bg-secondary border-input'} border rounded px-4 py-2 inline-block`}>
                  <a 
                    href={cta.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={`${cta.type === 'primary' ? 'text-primary' : 'text-secondary-foreground'} font-medium text-sm flex items-center`}
                  >
                    <ExternalLink className="mr-1 h-3 w-3" />
                    {cta.text}
                  </a>
                </div>
                <p className="text-xs text-muted-foreground mt-2 break-all">
                  URL: {cta.url} | Position: {cta.position}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Import Actions */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-foreground">Ready to Import</h3>
              <p className="text-sm text-muted-foreground">
                Selected: {[
                  selections.includeTitle && content.title && 'Title',
                  selections.includeFeaturedImage && content.featuredImage && 'Featured Image',
                  selections.includeContent && content.content && `Main Content (${content.wordCount || 0} words)`,
                  selections.includeCtas && content.ctas?.length && `${content.ctas.length} CTAs`
                ].filter(Boolean).join(', ') || 'No content selected'}
              </p>
            </div>
            <div className="flex items-center space-x-3">
       
              <Button 
                onClick={handleImport} 
                disabled={isImporting || importSuccess}
                className={importSuccess ? "bg-green-600 hover:bg-green-700" : ""}
                data-testid="button-import-content"
              >
                {importSuccess ? (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Imported Successfully
                  </>
                ) : isImporting ? (
                  "Importing..."
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Import as Draft
                  </>
                )}
              </Button>
            </div>
          </div>
          
          {/* Success Message */}
          {importSuccess && (
            <div className="mt-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md p-4 text-green-800 dark:text-green-200">
              <div className="flex items-center">
                <CheckCircle className="text-green-600 mr-2 h-4 w-4" />
                <span className="font-medium">Content imported successfully!</span>
              </div>
              <p className="text-sm mt-1">
                New draft post created: <a href="#" className="underline hover:no-underline">View in Posts</a>
              </p>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
