import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  IconButton,
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
} from "@auspices/iris";
import type { ReactElement } from "react";

type ImageActionsProps = {
  image: { url: string; width?: number | null; height?: number | null };
  maxWidth?: number;
  children: ReactElement;
};

export function ImageActions({ image, maxWidth, children }: ImageActionsProps) {
  const download = (
    <a href={image.url} target="_blank" rel="noreferrer">
      Download image
      {image.width && image.height ? (
        <>
          {" "}
          @{image.width}×{image.height}
        </>
      ) : null}
    </a>
  );
  return (
    <div className="image-frame" style={{ maxWidth }}>
      <ContextMenu>
        <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem asChild>{download}</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <Menu>
        <MenuTrigger asChild>
          <IconButton
            className="image-actions"
            variant="floating"
            icon="more"
            label="Image options"
          />
        </MenuTrigger>
        <MenuContent align="end">
          <MenuItem asChild>{download}</MenuItem>
        </MenuContent>
      </Menu>
    </div>
  );
}
