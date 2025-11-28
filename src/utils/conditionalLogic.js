export function shouldShowQuestion(rules, answersSoFar) {
  if (!rules) return true;

  const { logic, conditions } = rules;
  if (!conditions || conditions.length === 0) return true;

  const evaluateCondition = (cond) => {
    const answer = answersSoFar[cond.questionKey];
    switch (cond.operator) {
      case 'equals': return answer === cond.value;
      case 'notEquals': return answer !== cond.value;
      case 'contains':
        if (!answer) return false;
        if (Array.isArray(answer)) return answer.includes(cond.value);
        if (typeof answer === 'string') return answer.includes(String(cond.value));
        return false;
      default: return false;
    }
  };

  if (logic === 'AND') return conditions.every(evaluateCondition);
  if (logic === 'OR') return conditions.some(evaluateCondition);
  return true;
}
