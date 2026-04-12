export function createAdminTimeslotModule(ctx) {
  const {
    appState,
    adminTimeslotForm,
    setStatus,
    requireBackendForWrite,
    post,
  } = ctx

  function resetAdminTimeslotForm() {
    adminTimeslotForm.restaurantId = ''
    adminTimeslotForm.date = ''
    adminTimeslotForm.time = ''
    adminTimeslotForm.availableSlots = 10
    setStatus('Timeslot form cleared.', 'info')
  }

  async function addTimeslot() {
    const restaurant = appState.restaurants.find((entry) => String(entry.id) === String(adminTimeslotForm.restaurantId))
    if (!restaurant || !adminTimeslotForm.date || !adminTimeslotForm.time) {
      setStatus('Choose a restaurant, date, and time before adding a slot.', 'warning')
      return
    }
    if (!requireBackendForWrite('Timeslot management')) return

    let createdId = appState.nextIds.timeslot++
    try {
      const response = await post('/timeslots', {
        restaurant_id: Number(adminTimeslotForm.restaurantId),
        date: adminTimeslotForm.date,
        time: adminTimeslotForm.time,
        available_slots: Number(adminTimeslotForm.availableSlots),
      })
      const created = await ctx.readSuccessfulJson(response, 'Backend timeslot creation failed.')
      createdId = created.id ?? createdId
    } catch (error) {
      setStatus(error.message || 'Timeslot could not be created in the backend.', 'error')
      return
    }
    ctx.invalidateApiCache(['list:/restaurants', 'list:/timeslots'])

    restaurant.timeslots.push({
      id: createdId,
      date: adminTimeslotForm.date,
      time: adminTimeslotForm.time,
      availableSlots: Number(adminTimeslotForm.availableSlots),
    })
    restaurant.timeslots.sort((left, right) => `${left.date}${left.time}`.localeCompare(`${right.date}${right.time}`))
    adminTimeslotForm.restaurantId = ''
    adminTimeslotForm.date = ''
    adminTimeslotForm.time = ''
    adminTimeslotForm.availableSlots = 10
    setStatus(`A new timeslot was added for ${restaurant.name}.`, 'success')
  }

  return {
    addTimeslot,
    resetAdminTimeslotForm,
  }
}
