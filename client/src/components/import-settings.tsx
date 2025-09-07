import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FolderInput } from "lucide-react";

interface ImportSettingsProps {
  settings: {
    postStatus: "draft" | "publish" | "private";
    category: string;
    author: string;
    includeAttribution: boolean;
  };
  onChange: (settings: ImportSettingsProps['settings']) => void;
}

export default function ImportSettings({ settings, onChange }: ImportSettingsProps) {
  const updateSetting = <K extends keyof typeof settings>(key: K, value: typeof settings[K]) => {
    onChange({
      ...settings,
      [key]: value,
    });
  };

  return (
    <Card data-testid="card-import-settings">
      <CardHeader>
        <CardTitle className="flex items-center">
          <FolderInput className="text-primary mr-2 h-5 w-5" />
          Import Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label className="text-sm font-medium text-foreground mb-2 block">Post Status</Label>
          <Select 
            value={settings.postStatus} 
            onValueChange={(value: "draft" | "publish" | "private") => updateSetting('postStatus', value)}
          >
            <SelectTrigger data-testid="select-post-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="publish">Publish</SelectItem>
              <SelectItem value="private">Private</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Label className="text-sm font-medium text-foreground mb-2 block">Category</Label>
          <Select 
            value={settings.category} 
            onValueChange={(value) => updateSetting('category', value)}
          >
            <SelectTrigger data-testid="select-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Uncategorized">Uncategorized</SelectItem>
              <SelectItem value="Blog Posts">Blog Posts</SelectItem>
              <SelectItem value="News">News</SelectItem>
              <SelectItem value="Resources">Resources</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Label className="text-sm font-medium text-foreground mb-2 block">Author</Label>
          <Select 
            value={settings.author} 
            onValueChange={(value) => updateSetting('author', value)}
          >
            <SelectTrigger data-testid="select-author">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Current User">Current User</SelectItem>
              <SelectItem value="Admin">Admin</SelectItem>
              <SelectItem value="Editor">Editor</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
