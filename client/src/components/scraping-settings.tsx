import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings } from "lucide-react";

interface ScrapingSettingsProps {
  settings: {
    autoDetectContent: boolean;
    extractImages: boolean;
    findCtas: boolean;
    cleanMarkup: boolean;
  };
  onChange: (settings: ScrapingSettingsProps['settings']) => void;
}

export default function ScrapingSettings({ settings, onChange }: ScrapingSettingsProps) {
  const updateSetting = (key: keyof typeof settings, value: boolean) => {
    onChange({
      ...settings,
      [key]: value,
    });
  };

  return (
    <Card data-testid="card-scraping-settings">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Settings className="text-primary mr-2 h-5 w-5" />
          Scraping Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium text-foreground">Auto-detect main content</Label>
          <Switch
            checked={settings.autoDetectContent}
            onCheckedChange={(checked) => updateSetting('autoDetectContent', checked)}
            data-testid="switch-auto-detect"
          />
        </div>
        
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium text-foreground">Extract images</Label>
          <Switch
            checked={settings.extractImages}
            onCheckedChange={(checked) => updateSetting('extractImages', checked)}
            data-testid="switch-extract-images"
          />
        </div>
        
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium text-foreground">Find call-to-actions</Label>
          <Switch
            checked={settings.findCtas}
            onCheckedChange={(checked) => updateSetting('findCtas', checked)}
            data-testid="switch-find-ctas"
          />
        </div>
        
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium text-foreground">Clean HTML markup</Label>
          <Switch
            checked={settings.cleanMarkup}
            onCheckedChange={(checked) => updateSetting('cleanMarkup', checked)}
            data-testid="switch-clean-markup"
          />
        </div>
      </CardContent>
    </Card>
  );
}
