import { useState } from "react";
import { Button, Popover } from "antd";
import EmojiPicker, { type EmojiClickData } from "emoji-picker-react";

interface EmojiPickerInputProps {
  value?: string;
  onChange?: (value: string) => void;
}

// Dipakai sebagai custom form control di dalam antd Form.Item (otomatis dapat prop value/onChange).
export function EmojiPickerInput({ value, onChange }: EmojiPickerInputProps) {
  const [open, setOpen] = useState(false);

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    onChange?.(emojiData.emoji);
    setOpen(false);
  };

  return (
    <Popover
      trigger="click"
      open={open}
      onOpenChange={setOpen}
      content={<EmojiPicker onEmojiClick={handleEmojiClick} width={320} height={400} />}
    >
      <Button className="flex w-full items-center justify-start">
        {value ? <span className="text-xl">{value}</span> : <span className="text-gray-400">Pilih emoji</span>}
      </Button>
    </Popover>
  );
}
