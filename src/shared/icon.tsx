import React from 'react';
import { Text } from 'react-native';

/** What a custom icon receives */
export interface DialogIconProps {
  color: string;
  size: number;
}

/** An emoji or text, a ready element, or a function that receives color and size */
export type DialogIcon = string | React.ReactElement | ((props: DialogIconProps) => React.ReactNode);

export function renderIcon(icon: DialogIcon, props: DialogIconProps): React.ReactNode {
  if (typeof icon === 'function') return icon(props);
  if (typeof icon === 'string') {
    return <Text style={{ fontSize: props.size, lineHeight: props.size * 1.25, color: props.color }}>{icon}</Text>;
  }
  return icon;
}
