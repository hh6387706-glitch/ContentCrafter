import { Card, CardContent } from "@/components/ui/card";
import { Search, Type, Image, AlignLeft, MousePointer } from "lucide-react";

export default function EmptyState() {
  return (
    <Card data-testid="card-empty-state">
      <CardContent className="p-12 text-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
            <Search className="text-muted-foreground text-2xl" />
          </div>
          <h3 className="text-xl font-semibold text-foreground">Ready to Extract Content</h3>
          <p className="text-muted-foreground max-w-md">
            Enter a website URL in the form on the left to start analyzing and extracting content. 
            We'll automatically detect titles, images, main content, and call-to-actions.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 text-center">
            <div className="p-4">
              <Type className="text-primary text-2xl mb-2 mx-auto" />
              <p className="text-xs text-muted-foreground">Auto-detect<br />titles</p>
            </div>
            <div className="p-4">
              <Image className="text-primary text-2xl mb-2 mx-auto" />
              <p className="text-xs text-muted-foreground">Extract<br />images</p>
            </div>
            <div className="p-4">
              <AlignLeft className="text-primary text-2xl mb-2 mx-auto" />
              <p className="text-xs text-muted-foreground">Clean<br />content</p>
            </div>
            <div className="p-4">
              <MousePointer className="text-primary text-2xl mb-2 mx-auto" />
              <p className="text-xs text-muted-foreground">Find<br />CTAs</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
