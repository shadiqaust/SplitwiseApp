import { ScrollView, Text, View, StyleSheet } from "react-native";
import { useColors } from "@/hooks/useColors";

export default function PrivacyPolicyScreen() {
  const colors = useColors();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.updated, { color: colors.mutedForeground }]}>
        Last updated: July 2026
      </Text>

      <Section title="Overview" colors={colors}>
        Splitix ("we", "our", or "us") is a bill-splitting app that helps you
        track shared expenses with friends and groups. This Privacy Policy
        explains what personal data we collect, how we use it, and your rights
        regarding that data.
      </Section>

      <Section title="Data we collect" colors={colors}>
        <BulletItem colors={colors} label="Account information">
          Your name, email address, and password (stored as a salted hash — we
          never store your plain-text password).
        </BulletItem>
        <BulletItem colors={colors} label="Profile data">
          An optional avatar image and country you choose to set.
        </BulletItem>
        <BulletItem colors={colors} label="Financial records">
          Expense amounts, descriptions, currency, payer, and split details you
          enter. Payment/settle-up records between group members.
        </BulletItem>
        <BulletItem colors={colors} label="Group membership">
          Names of groups you create or join, and the member list of those
          groups.
        </BulletItem>
        <BulletItem colors={colors} label="Usage data">
          Activity timestamps (when expenses are created/edited) used to power
          the activity feed.
        </BulletItem>
      </Section>

      <Section title="How we use your data" colors={colors}>
        <BulletItem colors={colors}>
          Provide the core expense-splitting service — recording expenses,
          calculating balances, and enabling settle-up between members.
        </BulletItem>
        <BulletItem colors={colors}>
          Send in-app notifications about new expenses and settle-up requests
          in your groups.
        </BulletItem>
        <BulletItem colors={colors}>
          Display your name and avatar to other members of groups you belong to.
        </BulletItem>
        <BulletItem colors={colors}>
          Enforce free-tier limits (5 expenses per day) and grant Pro status via
          referrals or admin action.
        </BulletItem>
      </Section>

      <Section title="Data sharing" colors={colors}>
        We do not sell, rent, or share your personal data with any third-party
        advertisers or data brokers.{"\n\n"}
        Your expense and balance data is visible to other members of the same
        group — this is required for the app to function.{"\n\n"}
        We use a self-hosted PostgreSQL database to store all data. No analytics
        or tracking SDKs are included in this app.
      </Section>

      <Section title="Data retention" colors={colors}>
        Your data is retained for as long as your account is active. If you
        delete your account, your personal data (name, email, avatar) is removed
        within 30 days. Anonymised expense records may be retained for up to 90
        days for balance reconciliation within groups, after which they are
        permanently deleted.
      </Section>

      <Section title="Your rights" colors={colors}>
        <BulletItem colors={colors} label="Access">
          You can view all your data at any time inside the app.
        </BulletItem>
        <BulletItem colors={colors} label="Correction">
          Update your name, avatar, and currency at any time in Profile
          settings.
        </BulletItem>
        <BulletItem colors={colors} label="Deletion">
          Contact us to request account and data deletion.
        </BulletItem>
        <BulletItem colors={colors} label="Portability">
          Contact us to request a copy of your expense data in JSON format.
        </BulletItem>
      </Section>

      <Section title="Security" colors={colors}>
        Passwords are hashed with bcrypt before storage. All data is
        transmitted over HTTPS. Authentication uses short-lived JWT tokens.
        We do not store payment card numbers or banking credentials — Splitix
        only records who owes whom within the app, not real financial
        transactions.
      </Section>

      <Section title="Children" colors={colors}>
        Splitix is not directed at children under 13. We do not knowingly
        collect data from children under 13. If you believe a child has
        provided us with personal data, please contact us and we will delete it.
      </Section>

      <Section title="Contact" colors={colors}>
        For privacy questions, data requests, or account deletion, contact us
        at: support@splitix.app
      </Section>
    </ScrollView>
  );
}

function Section({
  title,
  children,
  colors,
}: {
  title: string;
  children: React.ReactNode;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        {title}
      </Text>
      <Text style={[styles.body, { color: colors.mutedForeground }]}>
        {children}
      </Text>
    </View>
  );
}

function BulletItem({
  label,
  children,
  colors,
}: {
  label?: string;
  children: React.ReactNode;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <Text style={[styles.bullet, { color: colors.mutedForeground }]}>
      {"• "}
      {label ? (
        <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
          {label}:{" "}
        </Text>
      ) : null}
      {children}
      {"\n"}
    </Text>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 48, gap: 4 },
  updated: { fontFamily: "Inter_400Regular", fontSize: 12, marginBottom: 8 },
  section: { marginBottom: 20 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 16, marginBottom: 6 },
  body: { fontFamily: "Inter_400Regular", fontSize: 14, lineHeight: 22 },
  bullet: { fontFamily: "Inter_400Regular", fontSize: 14, lineHeight: 22 },
});
