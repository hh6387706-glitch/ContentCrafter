import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { scrapeRequestSchema, importRequestSchema } from "@shared/schema";
import { z } from "zod";
import * as cheerio from "cheerio";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Scrape content from URL
  app.post("/api/scrape", async (req, res) => {
    try {
      const validatedData = scrapeRequestSchema.parse(req.body);
      const { url, autoDetectContent, extractImages, findCtas, cleanMarkup } = validatedData;

      // Check if content already exists
      const existingContent = await storage.getScrapedContentByUrl(url);
      if (existingContent) {
        return res.json(existingContent);
      }

      // Fetch the webpage
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch webpage: ${response.status} ${response.statusText}`);
      }

      const html = await response.text();
      const $ = cheerio.load(html);

      // Extract site title
      const siteTitle = $('title').first().text() || 
                       $('meta[property="og:site_name"]').attr('content') || 
                       new URL(url).hostname;

      // Extract main title
      let title = '';
      if (autoDetectContent) {
        title = $('h1').first().text() || 
                $('meta[property="og:title"]').attr('content') || 
                $('title').first().text() || '';
      }

      // Extract main content
      let content = '';
      let wordCount = 0;
      if (autoDetectContent) {
        // Try to find main content area
        const contentSelectors = [
          'article',
          '[role="main"]',
          '.post-content',
          '.entry-content',
          '.content',
          'main',
          '.article-body'
        ];

        let $mainContent = $();
        for (const selector of contentSelectors) {
          $mainContent = $(selector);
          if ($mainContent.length > 0) break;
        }

        if ($mainContent.length === 0) {
          // Fallback: get all paragraphs
          $mainContent = $('p');
        }

        if (cleanMarkup) {
          // Remove unwanted elements
          $mainContent.find('script, style, nav, header, footer, aside, .ad, .advertisement').remove();
        }

        content = $mainContent.map((_, el) => $(el).text()).get().join('\n\n');
        wordCount = content.split(/\s+/).filter(word => word.length > 0).length;
      }

      // Extract featured image
      let featuredImage = null;
      if (extractImages) {
        const ogImage = $('meta[property="og:image"]').attr('content');
        const firstImg = $('img').first().attr('src');
        
        if (ogImage || firstImg) {
          const imageUrl = ogImage || firstImg;
          let absoluteUrl = imageUrl;
          
          // Convert relative URLs to absolute
          if (imageUrl && !imageUrl.startsWith('http')) {
            absoluteUrl = new URL(imageUrl, url).toString();
          }

          featuredImage = {
            url: absoluteUrl || '',
            alt: $('img').first().attr('alt') || title,
            width: parseInt($('img').first().attr('width') || '0') || undefined,
            height: parseInt($('img').first().attr('height') || '0') || undefined,
          };
        }
      }

      // Extract CTAs
      const ctas: Array<{
        text: string;
        url: string;
        type: 'primary' | 'secondary';
        position: string;
      }> = [];

      if (findCtas) {
        // Look for common CTA patterns
        const ctaSelectors = [
          'a[class*="button"]',
          'a[class*="btn"]',
          'a[class*="cta"]',
          'a[class*="call-to-action"]',
          '.button a',
          '.btn a',
          '.cta a'
        ];

        const ctaKeywords = [
          'learn more', 'read more', 'get started', 'sign up', 'subscribe',
          'download', 'buy now', 'shop now', 'contact', 'try free', 'demo'
        ];

        ctaSelectors.forEach(selector => {
          $(selector).each((_, el) => {
            const $el = $(el);
            const text = $el.text().trim();
            const href = $el.attr('href');
            
            if (text && href && text.length < 100) {
              const isKeyword = ctaKeywords.some(keyword => 
                text.toLowerCase().includes(keyword)
              );
              
              if (isKeyword || $el.closest('article').length > 0) {
                let absoluteUrl = href;
                if (!href.startsWith('http') && !href.startsWith('mailto') && !href.startsWith('tel')) {
                  absoluteUrl = new URL(href, url).toString();
                }

                const isPrimary = $el.hasClass('primary') || 
                                  $el.hasClass('btn-primary') || 
                                  $el.hasClass('button-primary') ||
                                  isKeyword;

                ctas.push({
                  text,
                  url: absoluteUrl,
                  type: isPrimary ? 'primary' : 'secondary',
                  position: $el.closest('article').length > 0 ? 'Article content' : 'Page sidebar'
                });
              }
            }
          });
        });
      }

      // Create scraped content record
      const scrapedContent = await storage.createScrapedContent({
        url,
        siteTitle,
        title,
        content,
        featuredImage,
        ctas: ctas.slice(0, 5), // Limit to 5 CTAs
        wordCount,
      });

      res.json(scrapedContent);
    } catch (error) {
      console.error('Scraping error:', error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : 'Failed to scrape content'
      });
    }
  });

  // Get scraped content by ID
  app.get("/api/scraped-content/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const content = await storage.getScrapedContent(id);
      
      if (!content) {
        return res.status(404).json({ message: "Content not found" });
      }
      
      res.json(content);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch content" });
    }
  });

  // Import content to WordPress format
  app.post("/api/import", async (req, res) => {
    try {
      const validatedData = importRequestSchema.parse(req.body);
      const { 
        scrapedContentId, 
        includeTitle, 
        includeFeaturedImage, 
        includeContent, 
        includeCtas,
        postStatus,
        category,
        author,
        includeAttribution,
        exportFormat
      } = validatedData;

      const scrapedContent = await storage.getScrapedContent(scrapedContentId);
      if (!scrapedContent) {
        return res.status(404).json({ message: "Scraped content not found" });
      }

      // Build the import data
      let title = includeTitle ? scrapedContent.title || 'Imported Content' : 'Imported Content';
      let content = includeContent ? scrapedContent.content || '' : '';
      let featuredImage = includeFeaturedImage ? scrapedContent.featuredImage : null;
      let ctas = includeCtas ? scrapedContent.ctas || [] : [];

      // Add attribution if requested
      if (includeAttribution && scrapedContent.url) {
        const attribution = `\n\n<em>Source: <a href="${scrapedContent.url}" target="_blank" rel="noopener">${scrapedContent.siteTitle || new URL(scrapedContent.url).hostname}</a></em>`;
        content += attribution;
      }

      // Create import record
      const importRecord = await storage.createImport({
        scrapedContentId,
        title,
        content,
        featuredImage,
        ctas,
        postStatus,
        category,
        author,
        includeAttribution,
        exportFormat,
      });

      // Generate export data based on format
      let exportData;
      if (exportFormat === 'xml') {
        // WordPress WXR format
        exportData = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:wp="http://wordpress.org/export/1.2/">
  <channel>
    <title>${scrapedContent.siteTitle || 'Imported Content'}</title>
    <item>
      <title><![CDATA[${title}]]></title>
      <content:encoded><![CDATA[${content}]]></content:encoded>
      <wp:status>${postStatus}</wp:status>
      <category domain="category" nicename="${category.toLowerCase().replace(/\s+/g, '-')}">${category}</category>
      <wp:post_type>post</wp:post_type>
      ${featuredImage ? `<wp:postmeta>
        <wp:meta_key>_thumbnail_id</wp:meta_key>
        <wp:meta_value>${featuredImage.url}</wp:meta_value>
      </wp:postmeta>` : ''}
    </item>
  </channel>
</rss>`;
      } else {
        // JSON format
        exportData = {
          title,
          content,
          status: postStatus,
          category,
          author,
          featured_image: featuredImage,
          ctas,
          source_url: scrapedContent.url,
          imported_at: importRecord.importedAt,
        };
      }

      res.json({
        import: importRecord,
        exportData,
      });
    } catch (error) {
      console.error('Import error:', error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : 'Failed to import content'
      });
    }
  });

  // Get all imports
  app.get("/api/imports", async (req, res) => {
    try {
      const imports = await storage.getAllImports();
      
      // Enrich with scraped content data
      const enrichedImports = await Promise.all(
        imports.map(async (importRecord) => {
          const scrapedContent = importRecord.scrapedContentId 
            ? await storage.getScrapedContent(importRecord.scrapedContentId)
            : null;
          
          return {
            ...importRecord,
            sourceUrl: scrapedContent?.url,
            siteName: scrapedContent?.siteTitle,
          };
        })
      );
      
      res.json(enrichedImports);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch imports" });
    }
  });

  // Delete import
  app.delete("/api/imports/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteImport(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Import not found" });
      }
      
      res.json({ message: "Import deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete import" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
