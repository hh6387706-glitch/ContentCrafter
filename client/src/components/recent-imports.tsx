import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { History, Globe, Edit, Eye, Trash2 } from "lucide-react";
import type { Import } from "@shared/schema";

export default function RecentImports() {
  const { toast } = useToast();
  
  const { data: imports = [], isLoading } = useQuery<(Import & { sourceUrl?: string; siteName?: string })[]>({
    queryKey: ['/api/imports'],
  });

  const handleDeleteImport = async (importId: string) => {
    try {
      await apiRequest("DELETE", `/api/imports/${importId}`);
      queryClient.invalidateQueries({ queryKey: ['/api/imports'] });
      
      toast({
        title: "Import Deleted",
        description: "The import has been removed successfully",
      });
    } catch (error) {
      toast({
        title: "Delete Failed",
        description: "Failed to delete the import",
        variant: "destructive",
      });
    }
  };

const formatDate = (date?: Date | string | null) => {
  if (!date) return "Unknown";

  // Convert string to Date if needed
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "Unknown";

  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60));

  if (diffInHours < 1) return "Less than 1 hour ago";
  if (diffInHours < 24) return `${diffInHours} hour(s) ago`;
  return d.toLocaleString(); // fallback for older dates
};

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Draft</Badge>;
      case 'publish':
        return <Badge variant="default" className="bg-green-100 text-green-800">Published</Badge>;
      case 'private':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800">Private</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getWordCount = (content: string) => {
    return content.split(/\s+/).filter(word => word.length > 0).length;
  };

  const getHostname = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  return (
    <Card data-testid="card-recent-imports">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center">
          <History className="text-primary mr-2 h-5 w-5" />
          Recent Imports
        </CardTitle>
        <Button variant="ghost" size="sm" className="text-primary hover:underline">
          View all imports
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Loading recent imports...</p>
          </div>
        ) : imports.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No imports yet. Start by scraping some content!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/30">
                <tr className="text-left">
                  <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Source
                  </th>
                  <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {imports.map((importItem) => (
                  <tr key={importItem.id} className="hover:bg-muted/30">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 bg-muted rounded border flex items-center justify-center">
                          <Globe className="text-muted-foreground text-xs" />
                        </div>
                        <span className="text-sm text-foreground">
                          {importItem.siteName || (importItem.sourceUrl ? getHostname(importItem.sourceUrl) : 'Unknown')}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-foreground">
                        {importItem.title.length > 50 
                          ? importItem.title.substring(0, 50) + '...'
                          : importItem.title
                        }
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {getWordCount(importItem.content)} words
                        {importItem.ctas && importItem.ctas.length > 0 && ` • ${importItem.ctas.length} CTAs`}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(importItem.postStatus)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(importItem.importedAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button 
                          className="text-primary hover:underline flex items-center"
                          data-testid={`button-edit-${importItem.id}`}
                        >
                          <Edit className="mr-1 h-3 w-3" />
                          Edit
                        </button>
                        <button 
                          className="text-primary hover:underline flex items-center"
                          data-testid={`button-view-${importItem.id}`}
                        >
                          <Eye className="mr-1 h-3 w-3" />
                          View
                        </button>
                        <button 
                          className="text-destructive hover:underline flex items-center"
                          onClick={() => handleDeleteImport(importItem.id)}
                          data-testid={`button-delete-${importItem.id}`}
                        >
                          <Trash2 className="mr-1 h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
