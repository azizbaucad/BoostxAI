"use client";

import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { useTheme } from "@/lib/theme-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function ThemeShowcase() {
  const { theme } = useTheme();

  const colors = [
    { name: "Brand 500", var: "--color-brand-500", class: "bg-brand-500" },
    { name: "Brand 600", var: "--color-brand-600", class: "bg-brand-600" },
    { name: "Accent 500", var: "--color-accent-500", class: "bg-accent-500" },
    { name: "Success 500", var: "--color-success-500", class: "bg-success-500" },
    { name: "Warning 500", var: "--color-warning-500", class: "bg-warning-500" },
    { name: "Danger 500", var: "--color-danger-500", class: "bg-danger-500" },
  ];

  const backgrounds = [
    { name: "Base", class: "bg-bg-base" },
    { name: "Elevated", class: "bg-bg-elevated" },
    { name: "Overlay", class: "bg-bg-overlay" },
    { name: "Subtle", class: "bg-bg-subtle" },
    { name: "Muted", class: "bg-bg-muted" },
  ];

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-text-primary">Theme Showcase</h1>
            <p className="text-text-secondary mt-2">
              Current theme: <span className="font-mono font-bold">{theme}</span>
            </p>
          </div>
          <ThemeSwitcher />
        </div>
      </div>

      {/* Theme Info Card */}
      <Card className="bg-bg-elevated border border-border-base p-6">
        <h2 className="text-xl font-bold text-text-primary mb-4">Theme System</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold text-text-primary mb-2">Features</h3>
            <ul className="space-y-1 text-sm text-text-secondary">
              <li>✓ Dark & Light modes</li>
              <li>✓ System preference detection</li>
              <li>✓ localStorage persistence</li>
              <li>✓ Smooth 250ms transitions</li>
              <li>✓ Accessible icons</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-text-primary mb-2">Implementation</h3>
            <ul className="space-y-1 text-text-secondary text-sm">
              <li>• CSS custom properties (variables)</li>
              <li>• React context (useTheme hook)</li>
              <li>• localStorage sync</li>
              <li>• Animated sun/moon icons</li>
              <li>• Full component support</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Color Palette */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-text-primary">Brand Colors</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {colors.map((color) => (
            <div key={color.var} className="space-y-2">
              <div
                className={`w-full h-24 rounded-lg ${color.class} border border-border-base shadow-md transition-all hover:shadow-lg`}
              />
              <div className="text-center">
                <p className="text-xs font-mono text-text-secondary">{color.name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Background Colors */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-text-primary">Background Colors</h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {backgrounds.map((bg) => (
            <div
              key={bg.name}
              className={`${bg.class} p-6 rounded-lg border border-border-base space-y-2 transition-all hover:shadow-md`}
            >
              <p className="font-semibold text-text-primary">{bg.name}</p>
              <p className="text-xs text-text-tertiary">Background layer</p>
            </div>
          ))}
        </div>
      </div>

      {/* Components */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-text-primary">Components</h2>

        {/* Buttons */}
        <div className="space-y-3">
          <h3 className="font-semibold text-text-primary">Buttons</h3>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="accent">Accent</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button disabled>Disabled</Button>
          </div>
        </div>

        {/* Badges */}
        <div className="space-y-3">
          <h3 className="font-semibold text-text-primary">Badges</h3>
          <div className="flex flex-wrap gap-2">
            <Badge variant="default">Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="danger">Danger</Badge>
          </div>
        </div>

        {/* Cards */}
        <div className="space-y-3">
          <h3 className="font-semibold text-text-primary">Card</h3>
          <Card className="p-4">
            <h4 className="font-semibold text-text-primary mb-2">Example Card</h4>
            <p className="text-text-secondary text-sm">
              Cards adapt to the current theme with appropriate colors and shadows.
            </p>
          </Card>
        </div>
      </div>

      {/* Text Hierarchy */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-text-primary">Text Hierarchy</h2>
        <div className="space-y-3 p-6 bg-bg-subtle rounded-lg border border-border-base">
          <h3 className="text-xl font-bold text-text-primary">Primary Text</h3>
          <p className="text-text-secondary">Secondary Text — Medium contrast for body text</p>
          <p className="text-text-tertiary">Tertiary Text — Lower contrast for hints</p>
          <p className="text-text-disabled">Disabled Text — Very low contrast</p>
        </div>
      </div>

      {/* Developer Notes */}
      <Card className="bg-gradient-to-r from-brand-500 to-accent-500 bg-opacity-10 border border-border-base p-6">
        <h2 className="text-xl font-bold text-text-primary mb-4">Developer Notes</h2>
        <div className="space-y-2 text-sm text-text-secondary">
          <p>• Use <code className="bg-bg-subtle px-2 py-1 rounded text-xs font-mono">useTheme()</code> hook to access current theme</p>
          <p>• Toggle with <code className="bg-bg-subtle px-2 py-1 rounded text-xs font-mono">toggleTheme()</code> function</p>
          <p>• CSS vars update automatically on theme change</p>
          <p>• All animations respect <code className="bg-bg-subtle px-2 py-1 rounded text-xs font-mono">prefers-reduced-motion</code></p>
        </div>
      </Card>
    </div>
  );
}
