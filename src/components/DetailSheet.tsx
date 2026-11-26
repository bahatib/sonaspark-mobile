import { StyleSheet, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Badge } from '@/components/cards';
import { Txt } from '@/components/Txt';
import { aqiColors, colors } from '@/theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  tone: 'alert' | 'guide';
  title: string;
  caption: string;
  body: string;
  listTitle: string;
  items: string[];
};

/** The panel of the "alerts-details" frame; toolkits and policy summaries reuse the same layout. */
export function DetailSheet({ visible, onClose, tone, title, caption, body, listTitle, items }: Props) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <Badge tone={tone} size={48} />
        <View style={styles.heading}>
          <Txt variant="heading6" color={colors.black}>{title}</Txt>
          <Txt variant="caption" color={aqiColors.risk} style={styles.caption}>{caption}</Txt>
        </View>
      </View>
      {body !== '' && <Txt variant="bodySmall" color={colors.black} style={styles.body}>{body}</Txt>}
      {items.length > 0 && (
        <>
          <Txt variant="heading6" color={colors.black} style={styles.listTitle}>{listTitle}</Txt>
          <View style={styles.list}>
            {items.map((item) => (
              <View key={item} style={styles.item}>
                <Txt>{item}</Txt>
              </View>
            ))}
          </View>
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: 20, marginLeft: 21, marginRight: 18, flexDirection: 'row' },
  heading: { flex: 1, marginLeft: 22, marginTop: 9 },
  caption: { marginTop: 4.5 },
  body: { marginTop: 17, marginLeft: 21, marginRight: 18 },
  listTitle: { marginTop: 9, marginLeft: 21, textDecorationLine: 'underline' },
  list: { marginTop: 11.5, marginLeft: 30, marginRight: 27, gap: 5 },
  item: { minHeight: 30, justifyContent: 'center' },
});
