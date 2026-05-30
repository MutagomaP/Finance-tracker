import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  Appbar,
  HelperText,
  Menu,
  Snackbar,
  Text,
  TextInput,
} from 'react-native-paper';

import CustomButton from '../components/CustomButton';
import { useExpenses } from '../context/ExpenseContext';
import { categoryColors, colors, spacing } from '../theme/theme';
import { CATEGORIES, validateExpense } from '../utils/validators';

const todayISO = () => new Date().toISOString().split('T')[0];

const AddExpenseScreen = ({ navigation }) => {
  const { addExpense } = useExpenses();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(todayISO());
  const [menuVisible, setMenuVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ text: '', error: false });

  const handleSubmit = async () => {
    const { valid, errors: validationErrors } = validateExpense({
      title,
      amount,
      category,
      description,
    });
    setErrors(validationErrors);
    if (!valid) {
      setSnackbar({ text: 'Please enter all required fields', error: true });
      return;
    }

    setLoading(true);
    try {
      await addExpense({
        title: title.trim(),
        amount: Number(amount),
        category,
        description: description.trim(),
        date,
      });
      setSnackbar({ text: 'Expense added successfully', error: false });
      setTimeout(() => navigation.goBack(), 600);
    } catch (e) {
      setSnackbar({
        text: e.friendlyMessage || 'Failed to save expense',
        error: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.flex}>
      <Appbar.Header style={styles.appbar}>
        <Appbar.BackAction color={colors.white} onPress={() => navigation.goBack()} />
        <Appbar.Content title="Add Expense" titleStyle={styles.appbarTitle} />
      </Appbar.Header>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            label="Title *"
            mode="outlined"
            value={title}
            onChangeText={setTitle}
            error={!!errors.title}
            style={styles.input}
          />
          <HelperText type="error" visible={!!errors.title}>
            {errors.title}
          </HelperText>

          <TextInput
            label="Amount *"
            mode="outlined"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            left={<TextInput.Icon icon="cash" />}
            error={!!errors.amount}
            style={styles.input}
          />
          <HelperText type="error" visible={!!errors.amount}>
            {errors.amount}
          </HelperText>

          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <TextInput
                label="Category *"
                mode="outlined"
                value={category}
                editable={false}
                right={<TextInput.Icon icon="menu-down" onPress={() => setMenuVisible(true)} />}
                onPressIn={() => setMenuVisible(true)}
                error={!!errors.category}
                style={styles.input}
              />
            }
          >
            {CATEGORIES.map((cat) => (
              <Menu.Item
                key={cat}
                title={cat}
                leadingIcon="circle"
                onPress={() => {
                  setCategory(cat);
                  setMenuVisible(false);
                }}
                titleStyle={{ color: categoryColors[cat] || colors.text }}
              />
            ))}
          </Menu>
          <HelperText type="error" visible={!!errors.category}>
            {errors.category}
          </HelperText>

          <TextInput
            label="Description"
            mode="outlined"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            error={!!errors.description}
            style={styles.input}
          />
          <HelperText type="error" visible={!!errors.description}>
            {errors.description}
          </HelperText>

          <TextInput
            label="Date (YYYY-MM-DD)"
            mode="outlined"
            value={date}
            onChangeText={setDate}
            left={<TextInput.Icon icon="calendar" />}
            placeholder="2026-05-29"
            style={styles.input}
          />
          <Text style={styles.hint}>Defaults to today. Edit if needed.</Text>

          <CustomButton
            icon="content-save"
            onPress={handleSubmit}
            loading={loading}
            style={styles.submit}
          >
            Save Expense
          </CustomButton>
        </ScrollView>
      </KeyboardAvoidingView>

      <Snackbar
        visible={!!snackbar.text}
        onDismiss={() => setSnackbar({ text: '', error: false })}
        duration={2500}
        style={{ backgroundColor: snackbar.error ? colors.danger : colors.secondary }}
      >
        {snackbar.text}
      </Snackbar>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  appbar: { backgroundColor: colors.primary },
  appbarTitle: { color: colors.white, fontWeight: '700' },
  content: { padding: spacing.md },
  input: { backgroundColor: colors.surface },
  hint: { color: colors.muted, fontSize: 12, marginTop: 2, marginBottom: spacing.sm },
  submit: { marginTop: spacing.md },
});

export default AddExpenseScreen;
