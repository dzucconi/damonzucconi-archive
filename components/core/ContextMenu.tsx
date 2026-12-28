import {
  IconButton,
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
} from "@auspices/iris";

type ContextMenuProps = {
  image: { url: string; width?: number | null; height?: number | null };
  onOpen: () => void;
  onClose: () => void;
};

export function ContextMenu({ image, onOpen, onClose }: ContextMenuProps) {
  return (
    <Menu onOpenChange={(open) => (open ? onOpen() : onClose())}>
      <MenuTrigger asChild>
        <IconButton
          className="image-actions"
          variant="floating"
          icon="more"
          label="Image options"
        />
      </MenuTrigger>
      <MenuContent align="end">
        <MenuItem asChild>
          <a href={image.url} target="_blank" rel="noreferrer">
            Download image
            {image.width && image.height ? (
              <>
                {" "}
                @{image.width}×{image.height}
              </>
            ) : null}
          </a>
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
