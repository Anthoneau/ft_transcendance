// Tournament page functionality
export async function tournamentListener(): Promise<void> {
    console.log('🎮 Tournament page loaded');

    const TOURNAMENT_API = 'http://localhost:3004';

    // Load tournaments
    async function loadTournaments() {
        try {
            const response = await fetch(`${TOURNAMENT_API}/tournaments`);
            const data = await response.json();
            displayTournaments(data.tournaments || []);
        } catch (error) {
            console.error('Failed to load tournaments:', error);
        }
    }

    // Display tournaments in the list
    function displayTournaments(tournaments: any[]) {
        const list = document.getElementById('tournament-list');
        if (!list) return;

        if (tournaments.length === 0) {
            list.innerHTML = '<p class="mono-text">No tournaments available. Create one!</p>';
            return;
        }

        list.innerHTML = tournaments.map(t => `
            <div class="border-2 border-black p-4 mb-4">
                <h3 class="font-bold text-lg">${t.name}</h3>
                <p class="mono-text">Status: ${t.status}</p>
                <p class="mono-text">Players: ${t.max_players} max</p>
                <button 
                    class="bg-black text-white px-4 py-2 mt-2 hover:bg-gray-800"
                    onclick="viewTournament(${t.id})">
                    View Details
                </button>
            </div>
        `).join('');
    }

    // Create tournament form submission
    const createForm = document.getElementById('create-tournament-form') as HTMLFormElement;
    if (createForm) {
        createForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(createForm);
            const name = formData.get('name') as string;
            const maxPlayers = parseInt(formData.get('max_players') as string);

            try {
                const response = await fetch(`${TOURNAMENT_API}/tournaments`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, max_players: maxPlayers })
                });

                if (response.ok) {
                    alert('Tournament created!');
                    createForm.reset();
                    await loadTournaments();
                } else {
                    alert('Failed to create tournament');
                }
            } catch (error) {
                console.error('Error creating tournament:', error);
                alert('Error creating tournament');
            }
        });
    }

    // Make viewTournament available globally
    (window as any).viewTournament = async (id: number) => {
        try {
            const [tournament, registrations, brackets] = await Promise.all([
                fetch(`${TOURNAMENT_API}/tournaments/${id}`).then(r => r.json()),
                fetch(`${TOURNAMENT_API}/tournaments/${id}/registrations`).then(r => r.json()),
                fetch(`${TOURNAMENT_API}/tournaments/${id}/brackets`).then(r => r.json())
            ]);

            displayTournamentDetails(tournament, registrations, brackets);
        } catch (error) {
            console.error('Error loading tournament details:', error);
        }
    };

    function displayTournamentDetails(tournament: any, registrations: any, brackets: any) {
        const details = document.getElementById('tournament-details');
        if (!details) return;

        details.innerHTML = `
            <div class="border-2 border-black p-6">
                <h2 class="text-2xl font-bold mb-4">${tournament.name}</h2>
                <p class="mono-text">Status: ${tournament.status}</p>
                <p class="mono-text">Max Players: ${tournament.max_players}</p>
                
                <div class="mt-6">
                    <h3 class="font-bold text-lg mb-2">Registered Players (${registrations.registrations?.length || 0})</h3>
                    ${registrations.registrations?.map((r: any) => 
                        `<p class="mono-text">- ${r.player_alias}</p>`
                    ).join('') || '<p class="mono-text">No players registered</p>'}
                </div>

                ${tournament.status === 'registration' ? `
                    <div class="mt-6">
                        <input 
                            type="text" 
                            id="player-name" 
                            placeholder="Your name"
                            class="border-2 border-black p-2 mr-2">
                        <button 
                            class="bg-black text-white px-4 py-2 hover:bg-gray-800"
                            onclick="registerPlayer(${tournament.id})">
                            Register
                        </button>
                        ${registrations.registrations?.length >= 2 ? `
                            <button 
                                class="bg-green-600 text-white px-4 py-2 ml-2 hover:bg-green-700"
                                onclick="startTournament(${tournament.id})">
                                Start Tournament
                            </button>
                        ` : ''}
                    </div>
                ` : ''}

                ${brackets.brackets?.length > 0 ? `
                    <div class="mt-6">
                        <h3 class="font-bold text-lg mb-2">Brackets</h3>
                        ${brackets.brackets.map((b: any) => `
                            <div class="border border-gray-400 p-3 mb-2">
                                <p class="mono-text">Round ${b.round}, Match ${b.position + 1}</p>
                                <p class="font-bold">${b.player1_alias} vs ${b.player2_alias || 'BYE'}</p>
                                ${b.winner_alias ? `<p class="text-green-600">Winner: ${b.winner_alias}</p>` : ''}
                            </div>
                        `).join('')}
                    </div>
                ` : ''}

                <button 
                    class="bg-gray-600 text-white px-4 py-2 mt-4 hover:bg-gray-700"
                    onclick="backToList()">
                    Back to List
                </button>
            </div>
        `;
    }

    (window as any).registerPlayer = async (tournamentId: number) => {
        const input = document.getElementById('player-name') as HTMLInputElement;
        const playerName = input?.value.trim();

        if (!playerName) {
            alert('Please enter your name');
            return;
        }

        try {
            const response = await fetch(`${TOURNAMENT_API}/tournaments/${tournamentId}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ player_alias: playerName })
            });

            if (response.ok) {
                alert('Registered successfully!');
                (window as any).viewTournament(tournamentId);
            } else {
                const error = await response.json();
                alert(error.error || 'Registration failed');
            }
        } catch (error) {
            console.error('Error registering:', error);
            alert('Error registering for tournament');
        }
    };

    (window as any).startTournament = async (tournamentId: number) => {
        try {
            const response = await fetch(`${TOURNAMENT_API}/tournaments/${tournamentId}/start`, {
                method: 'POST'
            });

            if (response.ok) {
                alert('Tournament started! Brackets generated.');
                (window as any).viewTournament(tournamentId);
            } else {
                const error = await response.json();
                alert(error.error || 'Failed to start tournament');
            }
        } catch (error) {
            console.error('Error starting tournament:', error);
            alert('Error starting tournament');
        }
    };

    (window as any).backToList = () => {
        const details = document.getElementById('tournament-details');
        if (details) details.innerHTML = '';
        loadTournaments();
    };

    // Initial load
    loadTournaments();
}
