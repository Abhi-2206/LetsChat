import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { COLORS } from '../constants/theme';

export default function Avatar({
  initials = '?',
  size = 48,
  backgroundColor = COLORS.primaryLight,
  textColor = COLORS.primaryDark,
  isOnline = false,
  showStatus = false,
}) {
  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: backgroundColor,
  };

  const textStyle = {
    fontSize: Math.round(size * 0.38),
    fontWeight: '700',
    color: textColor,
  };

  const dotSize = Math.max(10, Math.round(size * 0.26));
  const dotStyle = {
    width: dotSize,
    height: dotSize,
    borderRadius: dotSize / 2,
    backgroundColor: isOnline ? COLORS.online : COLORS.offline,
    borderWidth: 2,
    borderColor: COLORS.white,
    position: 'absolute',
    right: 0,
    bottom: 0,
  };

  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      <View style={[styles.avatar, containerStyle]}>
        <Text style={textStyle}>{initials}</Text>
      </View>
      {showStatus && <View style={dotStyle} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
  },
});
